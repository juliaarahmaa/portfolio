const paths = {
  cv: "M5 3h9l5 5v13H5ZM14 3v5h5M9 12h6m-6 4h6",
  close: "M6 6l12 12M18 6 6 18",
  moon: "M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
  file: "M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4",
  karya: "M4 4h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM12 17v4m-5 0h10",
  tentang: "M5 20V5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0 0 4h12M9 3v15",
  pendidikan: "M2 9l10-5 10 5-10 5ZM6 11v6q6 4 12 0v-6M22 9v7",
  pengalaman: "M4 7h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V9q0-2 2-2ZM8 7V4h8v3M2 12q10 4 20 0M12 13v3",
  pencapaian: "M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 6 5 6m11-6h4q0 6-5 6M12 15v6m-5 0h10",
  skill: "m4 15 12-12q1-1 2 0l3 3q1 1 0 2L9 20l-6 1ZM14 5l5 5",
  sertifikasi: "M6 10a6 6 0 1 1 12 0 6 6 0 1 1-12 0ZM8 15l-1 7 5-3 5 3-1-7",
  kontak: "M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2Zm-2 2 10 7L22 7",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  pointer: "M3 3l7 18 2-8 9-3ZM16 15l5 5",
  back: "M20 12H4m6-6-6 6 6 6",
  eye: "M2 12Q12-3 22 12 12 27 2 12ZM9 12a3 3 0 1 1 6 0 3 3 0 1 1-6 0Z",
};

export function RoomIcon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
