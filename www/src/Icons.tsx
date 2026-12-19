export function Icon({ name }: { name: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === "Play" ? (
        <>
          <path
            fill="#ffcc7c"
            stroke="#bd4737"
            strokeWidth="3"
            d="M12 13Q12 3 22 8L53 26Q64 33 53 40L22 58Q12 63 12 52Z"
          />
          <path
            stroke="none"
            fill="white"
            d="M14 13Q14 6 22 10L53 28Q60 32 53 35L22 52Q14 56 14 47Z"
          />
        </>
      ) : name === "Settings" ? (
        <>
          <defs>
            <linearGradient id="blue" x2="0" y2="1">
              <stop stopColor="#a1e7ff" />
              <stop offset="1" stopColor="#4a9bdf" />
            </linearGradient>
          </defs>
          <g stroke="#355d86" strokeWidth="3.5">
            <path
              fill="url(#blue)"
              fillRule="evenodd"
              d="M26 4Q32 2 38 4L40 11L45 13L52 10L59 18L55 25L57 29L62 31L61 41L54 43L51 48L52 55L43 60L37 55H29L24 60L14 56L15 49L11 44L4 43L2 33L9 29L10 24L6 18L13 10L21 14L25 11ZM32 22a11 11 0 1 0 .01 22A11 11 0 0 0 32 22"
            />
            <path stroke="white" opacity=".8" d="M18 29Q20 20 30 18" />
          </g>
        </>
      ) : name === "close" ? (
        <path d="M17 17L47 47M47 17L17 47" />
      ) : name === "expand" ? (
        <path d="M10 25V11H24M40 11H54V25M54 39V53H40M24 53H10V39" />
      ) : name === "exit" ? (
        <path d="M10 24H25V10M39 10V24H54M10 40H25V54M39 54V40H54" />
      ) : (
        <>
          <path d="M6 25H16L31 12V52L16 39H6Z" fill="currentColor" />
          {name === "mute" ? (
            <path d="M43 24L57 40M57 24L43 40" />
          ) : (
            <path d="M42 23Q50 32 42 41M50 14Q66 32 50 50" />
          )}
        </>
      )}
    </svg>
  );
}
export function Ribbon() {
  return (
    <div className="ribbon">
      <svg
        viewBox="0 0 400 65"
        fill="#ffdc9c"
        stroke="#98562e"
        strokeWidth="2.5"
        strokeLinejoin="round"
      >
        <path d="M44 17L2 22L16 41L6 63L48 58ZM356 17L398 22L384 41L394 63L352 58Z" />
        <path fill="#bf7039" d="M48 58L23 47L46 38M352 58L377 47L354 38" />
        <path fill="#fff1c9" d="M22 10Q200 -6 378 10L375 51Q200 38 25 51Z" />
        <path
          d="M28 13Q200 -1 372 13"
          stroke="white"
          fill="none"
          strokeWidth="4"
        />
      </svg>
      <span>A Little World Full of Stories</span>
    </div>
  );
}
