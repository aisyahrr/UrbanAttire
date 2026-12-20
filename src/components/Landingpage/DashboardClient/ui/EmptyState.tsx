import type { IconType } from "react-icons";

type Props = {
  icon: IconType;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
};

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: Props) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-14 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-50 text-gray-400">
        <Icon size={26} />
      </span>
      <h3 className="mt-4 font-poppins text-base font-bold text-gray-900">
        {title}
      </h3>
      <p className="mt-1.5 max-w-sm text-sm text-gray-500">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 rounded-xl bg-brandblue px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
