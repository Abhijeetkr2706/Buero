interface BeuroLogoProps {
  className?: string;
}

/**
 * Exact geometric rounded-square BEURO brand wordmark matching the supplied
 * BEURO website screenshots and brand identity.
 */
export function BeuroLogo({ className = 'h-5 w-auto' }: BeuroLogoProps) {
  return (
    <svg
      viewBox="0 0 180 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* B */}
      <path
        d="M2 3H20C25 3 28 5.4 28 9.6C28 12.6 26.3 14.5 23.6 15.1C26.9 15.8 29 18.1 29 21.6C29 26.1 25.5 28.5 20 28.5H2V3ZM7.2 13.1H19C21.6 13.1 22.8 11.9 22.8 10.2C22.8 8.4 21.6 7.4 19 7.4H7.2V13.1ZM7.2 24.1H19.4C22.2 24.1 23.6 22.9 23.6 20.8C23.6 18.7 22.1 17.5 19.4 17.5H7.2V24.1Z"
        fill="currentColor"
      />
      {/* E */}
      <path
        d="M37 3H62V7.6H42.2V13.3H59.5V17.7H42.2V23.9H62.5V28.5H37V3Z"
        fill="currentColor"
      />
      {/* U (squared rounded corners matching Dungeon/BEURO reference) */}
      <path
        d="M71 3H76.2V19.2C76.2 22.6 78 24.1 82.4 24.1H87.6C92 24.1 93.8 22.6 93.8 19.2V3H99V19.6C99 25.8 95 28.8 88 28.8H82C75 28.8 71 25.8 71 19.6V3Z"
        fill="currentColor"
      />
      {/* R */}
      <path
        d="M108 3H127.2C133 3 136.4 5.9 136.4 11.2C136.4 15.3 134 18.1 129.6 18.9L136.8 28.5H130.6L123.8 19.3H113.2V28.5H108V3ZM113.2 15H126.4C129.6 15 131.1 13.7 131.1 11.3C131.1 8.8 129.6 7.6 126.4 7.6H113.2V15Z"
        fill="currentColor"
      />
      {/* O (squared-oval architectural geometry matching reference) */}
      <path
        d="M153.5 2.7H165.5C172.8 2.7 177 6.5 177 13.5V18C177 25 172.8 28.8 165.5 28.8H153.5C146.2 28.8 142 25 142 18V13.5C142 6.5 146.2 2.7 153.5 2.7ZM154.2 7.4C149.4 7.4 147.3 9.4 147.3 13.8V17.7C147.3 22.1 149.4 24.1 154.2 24.1H164.8C169.6 24.1 171.7 22.1 171.7 17.7V13.8C171.7 9.4 169.6 7.4 164.8 7.4H154.2Z"
        fill="currentColor"
      />
    </svg>
  );
}
