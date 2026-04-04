import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setUser, setLoading } from '@/store/slices/authSlice';
import { login, register } from '@/api/auth';
import type { AuthInfo, RegisterData } from '@/types/user';
import { Modal } from '@/components/Modal/Modal';
import styles from './AuthModal.module.css';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [apiError, setApiError] = useState('');
  const dispatch = useAppDispatch();
  const isLoading = useAppSelector((s) => s.auth.isLoading);

  const validate = (): boolean => {
    const next: Record<string, boolean> = {};
    if (!email.trim()) next.email = true;
    if (!password.trim()) next.password = true;

    if (isRegister) {
      if (!name.trim()) next.name = true;
      if (!surname.trim()) next.surname = true;
      if (!confirmPassword.trim()) next.confirmPassword = true;
      if (password.trim() && confirmPassword.trim() && password !== confirmPassword) {
        next.password = true;
        next.confirmPassword = true;
        setApiError('Пароли не совпадают');
      }
    }

    if (!isRegister) {
      setApiError('');
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;
    dispatch(setLoading(true));
    try {
      if (isRegister) {
        const data: RegisterData = { email, password, name, surname };
        await register(data);
        setRegistrationSuccess(true);
        setIsRegister(false);
        setApiError('');
        setPassword('');
        setConfirmPassword('');
        setName('');
        setSurname('');
        setErrors({});
        return;
      } else {
        await login({ email, password } as AuthInfo);
        const { fetchProfile } = await import('@/api/auth');
        const user = await fetchProfile();
        dispatch(setUser(user));
        onClose();
        setEmail('');
        setPassword('');
        setConfirmPassword('');
        setName('');
        setSurname('');
        setErrors({});
      }

    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { error?: string } } }).response?.data?.error
          : 'Ошибка авторизации';
      setApiError(message || 'Ошибка авторизации');
    } finally {
      dispatch(setLoading(false));
    }
  };

  const toggleMode = () => {
    setIsRegister((v) => !v);
    setRegistrationSuccess(false);
    setErrors({});
    setApiError('');
    setConfirmPassword('');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={registrationSuccess ? 'Регистрация завершена' : isRegister ? 'Регистрация' : 'Вход'}
      variant="light"
    >
      {registrationSuccess ? (
        <div className={styles.successBlock}>
          <p className={styles.successText}>Используйте вашу электронную почту для входа</p>
          <button
            type="button"
            className={styles.submit}
            onClick={() => {
              setRegistrationSuccess(false);
              setIsRegister(false);
              setApiError('');
              setErrors({});
            }}
          >
            Войти
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className={styles.form}>
        <p className={styles.subtitle}>
          {isRegister
            ? 'Заполните данные для регистрации пользователя.'
            : 'Войдите в свою учётную запись.'}
        </p>
        {apiError && <p className={styles.apiError}>{apiError}</p>}
        <label className={styles.label}>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={errors.email ? styles.inputError : styles.input}
            autoComplete="email"
          />
        </label>

        {isRegister && (
          <>
            <label className={styles.label}>
              Имя
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={errors.name ? styles.inputError : styles.input}
                autoComplete="given-name"
              />
            </label>
            <label className={styles.label}>
              Фамилия
              <input
                type="text"
                value={surname}
                onChange={(e) => setSurname(e.target.value)}
                className={errors.surname ? styles.inputError : styles.input}
                autoComplete="family-name"
              />
            </label>
          </>
        )}

        <label className={styles.label}>
          Пароль
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={errors.password ? styles.inputError : styles.input}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
          />
        </label>

        {isRegister && (
          <label className={styles.label}>
            Подтвердите пароль
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={errors.confirmPassword ? styles.inputError : styles.input}
              autoComplete="new-password"
            />
          </label>
        )}
        <button type="submit" className={styles.submit} disabled={isLoading}>
          {isLoading ? 'Загрузка...' : isRegister ? 'Зарегистрироваться' : 'Войти'}
        </button>
        <button type="button" className={styles.toggle} onClick={toggleMode}>
          {isRegister ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Регистрация'}
        </button>
      </form>
      )}
    </Modal>
  );
}
