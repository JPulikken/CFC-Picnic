// src/api/gameApi.js

const BASE_URL = "https://find-family-api.onrender.com";

/**
 * Generate a game round
 * mode: "NAME_US" | "FIND_THE_FAMILY"
 * gender: "M" | "F" | undefined
 */
export async function generateGame({ mode, gender }) {
  const payload = {
    mode,
    gender: gender || null,
  };

  const res = await fetch(`${BASE_URL}/game/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error("Failed to generate game");
  }

  const data = await res.json();
  return data.members;
}

/**
 * Normalize backend member → frontend format
 */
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
