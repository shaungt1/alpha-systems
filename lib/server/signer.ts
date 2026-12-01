// Alpha Systems' pre-applied signature on both NDAs (per the approved NDA forms in public/documents).
export const companySigner = () => ({
  name: process.env.COMPANY_SIGNER_NAME?.trim() || "Shaun Pritchard",
  title: process.env.COMPANY_SIGNER_TITLE?.trim() || "Authorized Representative",
})
