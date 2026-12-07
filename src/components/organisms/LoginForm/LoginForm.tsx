import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { Button } from '../../atoms/Button/Button'
import { Icon } from '../../atoms/Icon/Icon'
import { LanguageSelector } from '../../molecules/LanguageSelector/LanguageSelector'
import { FormField } from '../../molecules/FormField/FormField'
import { PageHeader } from '../../molecules/PageHeader/PageHeader'
import { PasswordField } from '../../molecules/PasswordField/PasswordField'
import { useAuth } from '../../../hooks/useAuth'
import { HttpError } from '../../../lib/http'
import type { LoginInput } from '../../../types/auth'

const schema = z.object({
  email: z.string().trim().min(1, 'web.validation.required').pipe(z.email('web.validation.email')),
  password: z.string().min(1, 'web.validation.required'),
})

export function LoginForm() {
  const { t } = useTranslation()
  const { login } = useAuth()
  const {
    register, handleSubmit, setError, clearErrors, formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(schema) })

  async function submit(input: LoginInput) {
    clearErrors('root.server')
    try {
      const session = await login(input)
      if (!session.user.roles.some((role) => role === 'ROLE_ADMIN' || role === 'ROLE_USER')) {
        setError('root.server', { message: 'web.error.forbidden' })
      }
    } catch (error) {
      setError('root.server', { message: error instanceof HttpError ? error.messageKey : 'web.error.generic' })
    }
  }

  const serverError = errors.root?.server?.message

  return (
    <section className="ui-auth-card">
      <PageHeader
        className="ui-auth-form__header"
        actions={<LanguageSelector />}
        title={t('web.page.auth.login.title')}
        description={t('web.page.auth.login.subtitle')}
      />
      {serverError && (
        <div className="ui-auth-form__error" role="alert">
          <Icon name="alert" />
          <div>
            <p className="ui-auth-form__error-title">
              {t(serverError === 'web.error.invalidCredentials'
                ? 'web.page.auth.login.invalidCredentialsTitle'
                : 'web.page.auth.login.errorTitle')}
            </p>
            <p>{t(serverError)}</p>
          </div>
        </div>
      )}
      <form className="ui-auth-form" onSubmit={handleSubmit(submit)} aria-busy={isSubmitting} noValidate>
        <FormField
          {...register('email')}
          label={t('web.page.auth.login.email')}
          type="email"
          placeholder={t('web.page.auth.login.email.placeholder')}
          leading={<Icon name="mail" />}
          autoComplete="username"
          required
          error={errors.email?.message && t(errors.email.message)}
        />
        <PasswordField
          {...register('password')}
          label={t('web.page.auth.login.password')}
          autoComplete="current-password"
          placeholder={t('web.page.auth.login.password.placeholder')}
          leading={<Icon name="lock" />}
          required
          error={errors.password?.message && t(errors.password.message)}
        />
        <Button type="submit" loading={isSubmitting} size="lg">
          {!isSubmitting && <Icon name="logIn" />}
          {t(isSubmitting ? 'web.page.auth.login.button.loading' : 'web.page.auth.login.button.submit')}
        </Button>
      </form>
      <div className="ui-auth-form__note">
        <Icon name="info" />
        <p>{t('web.page.auth.login.accessNote')}</p>
      </div>
    </section>
  )
}
