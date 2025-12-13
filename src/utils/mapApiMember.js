export function mapApiMember(m) {
  return {
    id: m.member_id,
    name: m.display_name,
    gender: m.gender === "M" ? "male" : "female",
    familyId: m.family_id,
    img:
      m.image_metadata?.cloudinary_url ||
      m.image_metadata?.gdrive_url ||
      "",
  };
}
