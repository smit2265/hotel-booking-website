import { render, screen } from '@testing-library/react';
import App from '../App';

test('renders main navigation', () => {
  render(<App />);
  // Adjust the text below to match your Navbar/Sidebar
  expect(screen.getByText(/home/i)).toBeInTheDocument();
});
