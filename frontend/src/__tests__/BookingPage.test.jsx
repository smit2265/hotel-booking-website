import { render, screen } from '@testing-library/react';
import BookingPage from '../pages/BookingPage';

test('renders booking form', () => {
  render(<BookingPage />);
  expect(screen.getByLabelText(/number of guests/i)).toBeInTheDocument();
});
