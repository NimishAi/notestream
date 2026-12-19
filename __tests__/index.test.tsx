import { render } from '@testing-library/react-native';
import { Redirect } from 'expo-router';

import Index from '../src/app/index';

// The real Redirect needs a navigator; the test checks what the route asks for.
jest.mock('expo-router', () => ({
  Redirect: jest.fn(() => null),
}));

describe('Index route', () => {
  it('redirects the app to the sign-in screen', async () => {
    await render(<Index />);

    expect(Redirect).toHaveBeenCalled();
    expect(jest.mocked(Redirect).mock.calls[0][0]).toEqual({ href: '/login' });
  });
});
