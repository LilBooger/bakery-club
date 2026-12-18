/* Handgezeichnete Akzente aus dem ZIP-Entwurf (eigene SVGs, rein dekorativ). */

export function Rays({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 62 68" fill="currentColor" aria-hidden="true">
      <path d="M4 35Q0 24 6 6Q10-3 14 4Q17 10 9 34Q7 39 4 35M17 43Q22 26 40 14Q49 12 45 21Q37 33 21 45Q17 48 17 43M25 57Q41 47 57 47Q64 51 58 56Q38 62 26 61Q22 60 25 57" />
    </svg>
  );
}

export function HeartDoodle({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 56"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M32 50C27 42-4 19 6 8Q18-4 33 23Q44-4 56 7C69 20 38 41 33 51Q31 54 28 51" />
    </svg>
  );
}

export function Spark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 50 54" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" aria-hidden="true">
      <path d="M25 3C24 18 19 24 3 28C20 29 24 37 25 51C27 34 31 30 47 27C30 24 28 19 25 3Z" />
    </svg>
  );
}
