import { ORDER_STEPS, getOrderStepIndex } from "../constants/orderStatus";
import type { OrderStatus } from "../types";

interface OrderStatusStepperProps {
  status: OrderStatus | string;
}

export function OrderStatusStepper({ status }: OrderStatusStepperProps) {
  const currentStep = getOrderStepIndex(status);

  return (
    <div className="relative">
      <div className="absolute left-4 top-6 h-[calc(100%-2rem)] w-0.5 bg-gray-200" />
      <div
        className="absolute left-4 top-6 w-0.5 bg-green-600 transition-all duration-500 ease-out"
        style={{
          height: `${(currentStep / (ORDER_STEPS.length - 1)) * 100}%`,
        }}
      />
      <ul className="space-y-0">
        {ORDER_STEPS.map((step, index) => {
          const isActive = index === currentStep;
          const isPast = index < currentStep;
          return (
            <li
              key={step.status}
              className="relative flex gap-4 pb-8 last:pb-0"
            >
              <div
                className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                  isPast
                    ? "border-green-600 bg-green-600 text-white"
                    : isActive
                      ? "border-green-600 bg-white text-green-600 ring-4 ring-green-100"
                      : "border-gray-200 bg-white text-gray-400"
                }`}
              >
                {isPast ? (
                  <span className="text-sm">✓</span>
                ) : (
                  <span className="text-sm font-medium">{index + 1}</span>
                )}
              </div>
              <div
                className={`pt-0.5 transition-opacity duration-300 ${
                  isActive ? "opacity-100" : "opacity-70"
                }`}
              >
                <p
                  className={`font-medium ${
                    isActive ? "text-gray-900" : "text-gray-600"
                  }`}
                >
                  {step.label}
                </p>
                <p className="text-sm text-gray-500">{step.description}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
