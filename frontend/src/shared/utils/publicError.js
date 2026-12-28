const messages = {
  401: "Войдите в аккаунт заново",
  403: "Недостаточно прав",
  404: "Данные не найдены",
  413: "Файл слишком большой",
  422: "Проверьте введённые данные",
  429: "Слишком много запросов. Попробуйте позже",
};

export function publicErrorMessage(error, fallback) {
  return messages[error?.status] ?? fallback;
}
