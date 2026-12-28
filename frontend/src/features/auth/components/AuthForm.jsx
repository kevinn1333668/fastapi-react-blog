import { Form, Link, useActionData, useNavigation } from "react-router-dom";
import TextInput from "@/shared/ui/TextInput.jsx";
import SubmitButton from "@/shared/ui/SubmitButton.jsx";

export default function AuthForm({ register = false }) {
  const actionData = useActionData();
  const navigation = useNavigation();
  const title = register ? "Регистрация" : "Вход";

  return (
    <main className="auth-page flex min-h-dvh items-center justify-center px-4 py-8">
      <Form
        method="post"
        className="flex w-full max-w-sm flex-col gap-4 rounded-3xl bg-white p-5 shadow-xl shadow-blue-950/10 ring-1 ring-blue-950/5 sm:p-8"
      >
        <div className="flex items-center gap-2 font-semibold text-blue-950">
          <img className="size-7" src="/favicon.svg" alt="" /> EngBlog
        </div>
        <h1 className="mb-1 text-2xl font-bold">{register ? title : "Вход в аккаунт"}</h1>
        <TextInput
          type="text"
          name="username"
          label="Логин"
          required
          minLength={register ? 3 : undefined}
          maxLength={register ? 50 : undefined}
          autoComplete="username"
        />
        <TextInput
          type="password"
          name="password"
          label="Пароль"
          required
          minLength={register ? 3 : undefined}
          autoComplete={register ? "new-password" : "current-password"}
        />
        {register && (
          <TextInput
            type="password"
            name="password_confirm"
            label="Повторите пароль"
            required
            minLength={3}
            autoComplete="new-password"
          />
        )}
        {actionData?.error && <p role="alert" className="text-sm text-red-700">{actionData.error}</p>}
        <SubmitButton className="mt-1" pending={navigation.state === "submitting"} pendingText={title + "…"}>
          {register ? "Создать аккаунт" : "Войти"}
        </SubmitButton>
        <p className="text-sm text-center text-gray-600">
          {register ? "Уже есть аккаунт? " : "Нет аккаунта? "}
          <Link to={register ? "/login" : "/register"} className="font-medium text-blue-700 hover:underline">
            {register ? "Войти" : "Зарегистрироваться"}
          </Link>
        </p>
      </Form>
    </main>
  );
}
