import { LoginForm } from '../../components/organisms/LoginForm/LoginForm'
import { AuthLayout } from '../../components/templates/AuthLayout/AuthLayout'

export default function LoginPage() {
  return (
    <AuthLayout>
      <LoginForm />
    </AuthLayout>
  )
}
