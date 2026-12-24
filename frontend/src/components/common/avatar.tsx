import "./Avatar.scss";

interface AvatarProps {
  name: string;
  image: string | null;
  size?: "small" | "medium" | "large";
}

const TONES = 6;

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

const getTone = (name: string) =>
  [...name].reduce((total, letter) => total + letter.charCodeAt(0), 0) % TONES;

export default function Avatar({ name, image, size = "medium" }: AvatarProps) {
  if (image) {
    return <img className={`avatar avatar--${size}`} src={image} alt="" />;
  }

  return (
    <span className={`avatar avatar--${size} avatar--tone-${getTone(name)}`} aria-hidden="true">
      {getInitials(name)}
    </span>
  );
}
