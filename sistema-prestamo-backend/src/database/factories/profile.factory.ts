import { fakerES as faker } from "@faker-js/faker"
import type { profile_insert } from "~/modules/profile/profile.schema"

const extensions = ["LP", "SC", "CB", "CH", "OR", "PT", "TJ", "BE", "PD", "EX"] as const

export const create_faker_profile = (): profile_insert => {
  const first_name = faker.person.firstName()
  const last_name = faker.person.lastName()

  return {
    ci: faker.string.numeric({ length: { min: 6, max: 8 } }),
    ci_ext: faker.helpers.arrayElement(extensions),
    first_name,
    last_name,
    phone: `+591${faker.helpers.arrayElement(["6", "7"])}${faker.string.numeric(7)}`,
    email: faker.internet
      .email({ firstName: first_name, lastName: last_name })
      .toLowerCase(),
    address: faker.location.streetAddress()
  }
}
