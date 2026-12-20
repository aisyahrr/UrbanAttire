import { FaCheck } from "react-icons/fa";
import type { TrackingStep } from "@/types/customer";

export default function DeliveryProgress({ steps }: { steps: TrackingStep[] }) {
  return (
    <div className="w-full overflow-x-auto scrollbar-hide">
      <div className="flex min-w-[420px] items-start">
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          const nextDone = steps[index + 1]?.done;

          return (
            <div
              key={step.label}
              className={`flex items-start ${isLast ? "" : "flex-1"}`}
            >
              <div className="flex w-20 flex-col items-center gap-1.5 text-center sm:w-24">
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition ${
                    step.done
                      ? "bg-brandblue text-white"
                      : "bg-gray-100 text-gray-400"
                  }`}
                >
                  {step.done ? <FaCheck size={10} /> : index + 1}
                </span>
                <span
                  className={`text-[11px] leading-tight ${
                    step.done
                      ? "font-semibold text-gray-800"
                      : "text-gray-400"
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {!isLast && (
                <div className="mx-1 mt-3 h-0.5 flex-1 overflow-hidden rounded-full bg-gray-200">
                  <div
                    className={`h-full rounded-full bg-brandblue transition-all duration-500 ${
                      nextDone ? "w-full" : "w-0"
                    }`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
