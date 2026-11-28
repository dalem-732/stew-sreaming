import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios';
import { apiClient, setUnauthorizedHandler } from './client';

function adapterWithStatus(status: number): AxiosAdapter {
  return (config: InternalAxiosRequestConfig) => {
    const response = { data: {}, status, statusText: '', headers: {}, config };
    if (status >= 400) {
      return Promise.reject(
        new AxiosError('failed', 'ERR_BAD_REQUEST', config, undefined, response)
      );
    }
    return Promise.resolve(response);
  };
}

describe('apiClient', () => {
  afterEach(() => {
    setUnauthorizedHandler(null);
  });

  it('has a request timeout', () => {
    expect(apiClient.defaults.timeout).toBeGreaterThan(0);
  });

  it('calls the unauthorized handler on 401 and still rejects', async () => {
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    await expect(apiClient.get('/profile', { adapter: adapterWithStatus(401) })).rejects.toBeTruthy();
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('does not call the handler on other errors or success', async () => {
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    await expect(apiClient.get('/x', { adapter: adapterWithStatus(500) })).rejects.toBeTruthy();
    await apiClient.get('/x', { adapter: adapterWithStatus(200) });
    expect(handler).not.toHaveBeenCalled();
  });
});
