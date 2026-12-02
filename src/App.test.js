import { act, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import App from './App';
import { createAppStore } from './store/Store';
import { getDataFromApi } from './Utils/api';

jest.mock('./Utils/api', () => ({ getDataFromApi: jest.fn() }));

const renderApp = () => {
  const store = createAppStore();
  render(
    <Provider store={store}>
      <App />
    </Provider>
  );
  return store;
};

beforeEach(() => {
  getDataFromApi.mockResolvedValue({
    contents: [{ type: 'video', video: { videoId: 'abcdefghijk', title: 'A test video', author: { title: 'Test channel' } } }],
  });
});

test('renders the home feed', async () => {
  renderApp();
  expect(await screen.findByText('A test video')).toBeInTheDocument();
  // The test viewport is narrow, so the sidebar is a (hidden) drawer.
  expect(screen.getByRole('button', { name: 'History', hidden: true })).toBeInTheDocument();
});

test('Ctrl+K opens the command palette, Escape closes it', async () => {
  renderApp();
  await screen.findByText('A test video');

  act(() => {
    fireEvent.keyDown(document, { key: 'k', ctrlKey: true });
  });
  const input = screen.getByPlaceholderText(/type a command/i);
  fireEvent.change(input, { target: { value: 'lofi beats' } });
  expect(screen.getByText('Search YouTube for "lofi beats"')).toBeInTheDocument();

  fireEvent.keyDown(input, { key: 'Escape' });
  expect(screen.queryByPlaceholderText(/type a command/i)).not.toBeInTheDocument();
});

test('? opens the keyboard shortcuts dialog', async () => {
  renderApp();
  await screen.findByText('A test video');
  act(() => {
    fireEvent.keyDown(document.body, { key: '?' });
  });
  expect(screen.getByRole('dialog', { name: 'Keyboard shortcuts' })).toBeInTheDocument();
});
