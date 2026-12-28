import { isRouteErrorResponse, useRouteError } from "react-router-dom";

export default function ErrorBoundary() {
  const error = useRouteError();
  let message =
    "Что-то пошло не так. Обновите страницу или попробуйте позже.";

  if (import.meta.env.DEV) {
    if (isRouteErrorResponse(error)) {
      message = `${error.status} ${error.statusText}`;
    } else if (error instanceof Error) {
      message = error.message;
    }
  }

  return (
    <div className="surface mx-auto my-8 w-[calc(100%-2rem)] max-w-lg p-6">
      <h1 className="text-2xl font-semibold">Ошибка</h1>
      <p className="mt-2 text-gray-600">{message}</p>
    </div>
  );
}
