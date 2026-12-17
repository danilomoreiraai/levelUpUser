import portraitUrl from "@/assets/danilo-portrait.webp";

export function ProfilePhoto({
  src,
  name = "Danilo Moreira",
}: {
  src?: string;
  name?: string;
} = {}) {
  return (
    <img
      src={src || portraitUrl}
      alt={name}
      width={144}
      height={144}
      decoding="async"
      draggable={false}
      onContextMenu={(event) => event.preventDefault()}
      className="h-36 w-36 shrink-0 rounded-full border-4 border-white object-cover object-[center_20%] shadow-sm ring-1 ring-slate-200"
    />
  );
}
