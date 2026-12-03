import { ServerError } from "~/classes/server_error";
import { error_messages } from "~/data/error_messages";
import db from "~/database";
import type { session_user } from "../auth/auth.repository";
import type {
  CollateralAuction,
  CollateralCreate,
  CollateralListQuery,
  CollateralUpdate,
} from "./collateral.dto";
import { collateral_repository } from "./collateral.repository";

const today = () => new Date().toISOString().slice(0, 10);

const map_photos = (
  photos: {
    id: number;
    path: string;
    caption: string | null;
    sort_order: number;
  }[],
) =>
  photos.map((photo) => ({
    id: photo.id,
    path: photo.path,
    caption: photo.caption,
    sort_order: photo.sort_order,
  }));

type collateral_source = NonNullable<
  Awaited<ReturnType<typeof collateral_repository.find>>
>;

const map_collateral = (
  row: collateral_source,
  photos: {
    id: number;
    path: string;
    caption: string | null;
    sort_order: number;
  }[],
) => ({
  ...row,
  appraised_value: Number(row.appraised_value),
  balance: Number(row.balance ?? 0),
  days_overdue: Number(row.days_overdue ?? 0),
  auction_after_days: Number(row.auction_after_days),
  photos: map_photos(photos),
});

const get_collateral = async (id: number) => {
  const row = await collateral_repository.find(id);

  if (!row) throw new ServerError(error_messages.collateral_not_found, 404);

  const photos = await collateral_repository.find_photos([id]);

  return map_collateral(row, photos);
};

export const collateral_service = {
  list: async (query: CollateralListQuery) => {
    const offset = (query.page - 1) * query.limit;
    const { data, total } = await collateral_repository.list({
      q: query.q,
      custody_status: query.custody_status,
      guarantee_type_id: query.guarantee_type_id,
      loan_id: query.loan_id,
      limit: query.limit,
      offset,
    });

    const photos = await collateral_repository.find_photos(
      data.map((row) => row.id),
    );

    return {
      data: data.map((row) =>
        map_collateral(
          row,
          photos.filter((photo) => photo.collateral_id === row.id),
        ),
      ),
      count: total,
      limit: query.limit,
      offset,
      is_last_page: offset + data.length >= total,
    };
  },

  get: get_collateral,

  create: async (data: CollateralCreate, actor: session_user) => {
    const loan = await collateral_repository.find_loan(data.loan_id);

    if (!loan || loan.status !== "active" || loan.deactivated_at !== null) {
      throw new ServerError(error_messages.loan_not_payable, 409);
    }

    const type = await collateral_repository.find_type(data.guarantee_type_id);

    if (!type || type.deactivated_at) {
      throw new ServerError(error_messages.type_inactive, 409);
    }

    if (data.photos.length === 0) {
      throw new ServerError(error_messages.collateral_photo_required, 400);
    }

    const created = await db.transaction(async (tx) => {
      const collateral = await collateral_repository.create_collateral(
        {
          loan_id: data.loan_id,
          guarantee_type_id: data.guarantee_type_id,
          description: data.description,
          brand: data.brand ?? null,
          model: data.model ?? null,
          appraised_value: String(data.appraised_value),
          location: data.location,
          custody_status: "in_custody",
          received_at: data.received_at,
          condition_notes: data.condition_notes ?? null,
          created_by_id: actor.id,
        },
        tx,
      );

      if (!collateral) {
        throw new ServerError(error_messages.internal_error, 500);
      }

      if (data.serial) {
        await collateral_repository.create_serial(
          {
            collateral_id: collateral.id,
            kind: data.serial.kind,
            value: data.serial.value,
            detail: data.serial.detail ?? null,
          },
          tx,
        );
      }

      for (const [index, photo] of data.photos.entries()) {
        await collateral_repository.create_photo(
          {
            collateral_id: collateral.id,
            path: photo.path,
            caption: photo.caption ?? null,
            sort_order: index,
          },
          tx,
        );
      }

      return collateral;
    });

    return await get_collateral(created.id);
  },

  update: async (id: number, data: CollateralUpdate) => {
    const current = await get_collateral(id);

    if (
      current.custody_status === "returned" ||
      current.custody_status === "auctioned"
    ) {
      throw new ServerError(error_messages.collateral_not_editable, 409);
    }

    await collateral_repository.update(id, {
      description: data.description,
      brand: data.brand,
      model: data.model,
      appraised_value:
        data.appraised_value === undefined
          ? undefined
          : String(data.appraised_value),
      location: data.location,
      condition_notes: data.condition_notes,
    });

    return await get_collateral(id);
  },

  add_photo: async (id: number, path: string, caption?: string) => {
    const current = await get_collateral(id);

    if (
      current.custody_status === "returned" ||
      current.custody_status === "auctioned"
    ) {
      throw new ServerError(error_messages.collateral_not_editable, 409);
    }

    await collateral_repository.create_photo({
      collateral_id: id,
      path,
      caption: caption ?? null,
      sort_order: current.photos.length,
    });

    return await get_collateral(id);
  },

  remove_photo: async (id: number, photo_id: number) => {
    const current = await get_collateral(id);

    if (
      current.custody_status === "returned" ||
      current.custody_status === "auctioned"
    ) {
      throw new ServerError(error_messages.collateral_not_editable, 409);
    }

    const photo = await collateral_repository.find_photo(photo_id, id);

    if (!photo) {
      throw new ServerError(error_messages.collateral_photo_not_found, 404);
    }

    await collateral_repository.soft_delete_photo(photo_id);

    return photo.path;
  },

  return_collateral: async (id: number) => {
    const current = await get_collateral(id);

    if (
      current.custody_status !== "in_custody" &&
      current.custody_status !== "in_auction"
    ) {
      throw new ServerError(error_messages.collateral_status_invalid, 409);
    }

    const loan = await collateral_repository.find_loan(current.loan_id);

    if (!loan) throw new ServerError(error_messages.not_found, 404);

    if (Number(loan.balance) !== 0) {
      throw new ServerError(error_messages.collateral_balance_pending, 409);
    }

    await collateral_repository.update(id, {
      custody_status: "returned",
      returned_at: today(),
    });

    return await get_collateral(id);
  },

  auction: async (id: number, data: CollateralAuction, actor: session_user) => {
    const current = await get_collateral(id);
    const loan = await collateral_repository.find_loan(current.loan_id);

    if (!loan) throw new ServerError(error_messages.not_found, 404);

    if (data.action === "start") {
      if (current.custody_status !== "in_custody") {
        throw new ServerError(error_messages.collateral_status_invalid, 409);
      }

      if (loan.status !== "active" || Number(loan.balance) <= 0) {
        throw new ServerError(error_messages.collateral_status_invalid, 409);
      }

      await collateral_repository.update(id, {
        custody_status: "in_auction",
        auction_at: today(),
      });

      return await get_collateral(id);
    }

    if (current.custody_status !== "in_auction") {
      throw new ServerError(error_messages.collateral_status_invalid, 409);
    }

    if (loan.status !== "active") {
      throw new ServerError(error_messages.collateral_status_invalid, 409);
    }

    await db.transaction(async (tx) => {
      await collateral_repository.update(
        id,
        {
          custody_status: "auctioned",
          auction_at: today(),
        },
        tx,
      );
      await collateral_repository.update_loan_status(
        current.loan_id,
        "guarantee_executed",
        tx,
      );
      await collateral_repository.create_history(
        {
          loan_id: current.loan_id,
          from_status: loan.status,
          to_status: "guarantee_executed",
          reason: "Remate de garantía",
          changed_by_id: actor.id,
        },
        tx,
      );
    });

    return await get_collateral(id);
  },

  evaluate_due: async () => {
    const due = await collateral_repository.find_due();

    for (const item of due) {
      await collateral_repository.update(item.id, {
        custody_status: "in_auction",
        auction_at: today(),
      });
    }

    return due.length;
  },
};
