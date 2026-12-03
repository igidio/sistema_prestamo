export const create_token = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(32))

  return Buffer.from(bytes).toString("base64url")
}

export const hash_token = (token: string) =>
  new Bun.CryptoHasher("sha256").update(token).digest("hex")

export const hash_password = (password: string) => Bun.password.hash(password)

export const verify_password = (password: string, password_hash: string) =>
  Bun.password.verify(password, password_hash)
