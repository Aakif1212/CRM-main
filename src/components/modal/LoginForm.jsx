import { useForm } from '@mantine/form';
import { Button, Group, Stack, Text } from '@mantine/core';
import ButtonGradient from '../shared/ButtonGradient';
import FormField from './FormField';
import { Checkbox } from '@mantine/core';
import CustomAnchor from '../shared/CustomAnchor';
import { useAuth } from '../../providers/AuthProvider';
import { useNavigate } from 'react-router-dom';
import { IconMail, IconLock } from '@tabler/icons-react';
import googleIcon from '/icons/googleicon.png';
import { useGoogleLogin } from '@react-oauth/google';
import { FaArrowRightFromBracket } from 'react-icons/fa6';
import { useModal } from '../../hooks/useModal';
import { useEffect } from 'react';
import { useOnboardingStore } from '../../stores/onboardingStore';

const LoginForm = () => {
  const { isLoading, error, login, googleLogin, setError } = useAuth();
  const navigate = useNavigate();
  const { closeAuthModal, openAuthModal } = useModal();
  const { setUserRole, setAccountType } = useOnboardingStore();

  const form = useForm({
    initialValues: { email: '', password: '' },
    validate: {
      email: (val) => {
        if (!val) return 'Email is required';
        return /^\S+@\S+\.\S+$/.test(val) ? null : 'Invalid email';
      },
      password: (val) => {
        if (!val) return 'Password is required';
        return val.length < 6 ? 'Password must be at least 8 characters long.' : null;
      },
    },
    validateInputOnBlur: true,
  });

  const onSubmit = async (e) => {
    e.preventDefault();

    const validationResult = form.validate();
    const email = form.values.email;
    setError('');

    if (!validationResult.hasErrors) {
      const response = await login(email, form.values.password);
      if (response) {
        const userData = response.data?.userData;
        if (userData) {
          if (userData.role) setUserRole(userData.role);
          if (userData.accountType) setAccountType(userData.accountType);
        }

        closeAuthModal();
        navigate('/dashboard');
      }
    }
  };

  useEffect(() => {
    if (error === 'User account is not Verified. Please verify your account by entering OTP.') {
      const email = form.values.email;
      localStorage.setItem('resetEmail', email);
      openAuthModal('otp', {}, 'Verify OTP');
      setError('');
    }
  }, [error, openAuthModal, setError, form.values.email]);

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const { access_token } = tokenResponse;
        const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: {
            Authorization: `Bearer ${access_token}`,
          },
        });

        const userInfo = await userInfoResponse.json();
        const response = await googleLogin(
          userInfo.email,
          userInfo.name,
          userInfo.picture,
          userInfo.sub
        );

        if (response) {
          const userData = response.data?.userData;
          if (userData) {
            if (userData.role) setUserRole(userData.role);
            if (userData.accountType) setAccountType(userData.accountType);
          }

          closeAuthModal();
          navigate('/dashboard');
        }
      } catch (err) {
        console.error('Google login failed:', err);
        setError(err.response?.data?.message || 'Failed to log in with Google.');
      }
    },
    scope: 'openid email profile',
    onError: (errorResponse) => {
      console.error('Google login error:', errorResponse);
      setError('Failed to log in with Google.');
    },
  });

  return (
    <div className="w-full">
      <form autoComplete="on" onSubmit={onSubmit} disabled={isLoading}>
        <Stack gap="16px">
          <div className="text-center text-[#475569] font-normal">
            Let's sign in to your account and get started.
          </div>

          <div>
            <FormField
              label="Email Address"
              placeholder="Someone@gmail.com"
              icon={<IconMail size={20} />}
              disabled={isLoading}
              type="text"
              autoComplete="email"
              hasError={!!form.errors.email}
              required
              {...form.getInputProps('email')}
            />
            {form.errors.email && (
              <Text size="sm" c="#F43F5E" style={{ marginTop: '4px', fontWeight: '500' }}>
                {form.errors.email}
              </Text>
            )}
          </div>

          <div>
            <FormField
              label="Password"
              placeholder="*************"
              type="password"
              disabled={isLoading}
              icon={<IconLock size={20} />}
              autoComplete="current-password"
              hasError={!!form.errors.password}
              required
              {...form.getInputProps('password')}
            />
            {form.errors.password && (
              <Text size="sm" c="#F43F5E" style={{ marginTop: '4px', fontWeight: '500' }}>
                {form.errors.password}
              </Text>
            )}
          </div>

          {error && error !== 'User account is not Verified. Please verify your account by entering OTP.' && (
            <Text size="sm" c="#F43F5E">{error}</Text>
          )}

          <div className="flex justify-between items-center">
            <Checkbox defaultChecked label="Remember Me" color="#10D1FC" mb="0px" />
            <CustomAnchor
              text="Forgot Password?"
              onClick={() => openAuthModal('forgot_password', {}, 'Forgot Password')}
              style={{ alignSelf: 'flex-end' }}
            />
          </div>

          <Group justify="center">
            <ButtonGradient
              type="submit"
              text="Sign In"
              isLoading={isLoading}
              fullWidth
              rightIcon={<FaArrowRightFromBracket />}
            />
            <Button
              onClick={() => handleGoogleLogin()}
              style={{
                background: '#fff',
                color: 'black',
                border: '1px solid #CBD5E1',
                fontSize: '16px',
                fontWeight: '600',
                width: '100%',
                height: '42px',
              }}
            >
              <img src={googleIcon} alt="Google Icon" width="26px" height="26px" className="mr-3" />
              Sign In With Google
            </Button>
          </Group>
        </Stack>
      </form>

      <Group justify="center" gap={4} mt={14}>
        <Text size="sm" c="dimmed">
          Don't have an account?
        </Text>
        <CustomAnchor
          text="Sign Up"
          onClick={() => openAuthModal('role_selection', {}, 'Choose an Account Type')}
        />
      </Group>
    </div>
  );
};

export default LoginForm;
