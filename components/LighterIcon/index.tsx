const LighterIcon = ({ ...props }) => {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <rect width="16" height="16" rx="8" fill="black" />
      <g clipPath="url(#clip0_16366_29656)">
        <path
          d="M5.60156 11.9996L7.67985 10.365V4L5.60156 5.72386V11.9996Z"
          fill="#F3F3F3"
        />
        <path
          d="M8.3125 11.9987L10.3908 10.3672V7.83203L8.3125 9.55107V11.9987Z"
          fill="#F3F3F3"
        />
      </g>
      <defs>
        <clipPath id="clip0_16366_29656">
          <rect
            width="4.8"
            height="8"
            fill="white"
            transform="translate(5.60156 4)"
          />
        </clipPath>
      </defs>
    </svg>
  );
};

export default LighterIcon;
