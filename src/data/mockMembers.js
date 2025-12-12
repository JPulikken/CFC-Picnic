/**
 * src/data/mockMembers.js
 * Using Cloudinary-hosted passport photos for all members.
 */

const CLOUDINARY_BASE =
  "https://res.cloudinary.com/<cloud_name>/image/upload/c_fill,w_300,h_300,q_auto,f_auto/church-game/members";

const members = [
  {
    id: 1,
    name: "Alice Brown",
    family: "Brown",
    img: `${CLOUDINARY_BASE}/alice_brown.jpg`,
  },
  {
    id: 2,
    name: "Michael Smith",
    family: "Smith",
    img: `${CLOUDINARY_BASE}/michael_smith.jpg`,
  },
  {
    id: 3,
    name: "Jenny Brown",
    family: "Brown",
    img: `${CLOUDINARY_BASE}/jenny_brown.jpg`,
  },
  {
    id: 4,
    name: "Robert Jones",
    family: "Jones",
    img: `${CLOUDINARY_BASE}/robert_jones.jpg`,
  },
  {
    id: 5,
    name: "Samuel Smith",
    family: "Smith",
    img: `${CLOUDINARY_BASE}/samuel_smith.jpg`,
  },
  {
    id: 6,
    name: "Nora King",
    family: "King",
    img: `${CLOUDINARY_BASE}/nora_king.jpg`,
  },
];

export default members;
