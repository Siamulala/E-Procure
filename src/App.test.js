import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import Sidebar from './components/Sidebar';
import Inventory from './pages/Inventory';
import Settings from './pages/Settings';
import { InventoryProvider } from './contexts/InventoryContext';
import { chartColor, getTheme, THEMES } from './utils/themes';

jest.mock('react-chartjs-2', () => ({
  Pie: () => <div data-testid="pie-chart" />,
  Bar: () => <div data-testid="bar-chart" />,
  Line: () => <div data-testid="line-chart" />,
}));

beforeEach(() => {
  localStorage.clear();
});

test('renders the administrator login screen', () => {
  render(<App />);
  expect(screen.getByText(/Administrator login/i)).toBeInTheDocument();
});

test('redirects authenticated users to the single analytics dashboard from the home route', () => {
  localStorage.setItem(
    'user',
    JSON.stringify({ name: 'Admin', email: 'admin@easyprocure.com', role: 'Admin', password: 'admin' })
  );

  render(<App />);

  expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
});

test('shows profile actions in the navbar for signed-in users', () => {
  localStorage.setItem(
    'user',
    JSON.stringify({ name: 'Admin', email: 'admin@easyprocure.com', role: 'Admin', password: 'admin' })
  );

  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /open profile menu/i }));

  expect(screen.getByText(/Edit name/i)).toBeInTheDocument();
  expect(screen.getByText(/Change password/i)).toBeInTheDocument();
  expect(screen.getByText(/Sign out/i)).toBeInTheDocument();
});

test('Inventory beside Dashboard opens nested purchase, supplier, and stock folders', () => {
  render(
    <MemoryRouter
      initialEntries={['/inventory']}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <InventoryProvider>
        <Sidebar user={{ role: 'Admin' }} />
      </InventoryProvider>
    </MemoryRouter>
  );

  const dashboardLink = screen.getByRole('link', { name: 'Dashboard' });
  expect(dashboardLink).toHaveAttribute('href', '/inventory/dashboard');
  expect(screen.getAllByRole('link')[0]).toBe(dashboardLink);
  const inventoryToggle = screen.getByRole('button', { name: 'Inventory' });
  expect(inventoryToggle).toHaveAttribute('aria-expanded', 'false');
  fireEvent.click(inventoryToggle);
  const purchaseToggle = screen.getByRole('button', { name: 'Purchase' });
  expect(purchaseToggle).toHaveAttribute('aria-expanded', 'false');
  expect(screen.getByRole('button', { name: 'Supplier' })).toHaveAttribute('aria-expanded', 'false');
  expect(screen.getByRole('button', { name: 'Stock' })).toHaveAttribute('aria-expanded', 'false');
  expect(screen.getByRole('link', { name: 'Inventory Stock' })).toHaveAttribute('href', '/inventory');
  expect(document.querySelector('#inventory-submenu').firstElementChild).toHaveTextContent('Inventory Stock');
  expect(screen.queryByRole('link', { name: 'Purchase Orders' })).not.toBeInTheDocument();
  fireEvent.click(purchaseToggle);
  fireEvent.click(screen.getByRole('button', { name: 'Supplier' }));
  fireEvent.click(screen.getByRole('button', { name: 'Stock' }));
  expect(screen.getByRole('link', { name: 'Supplier Details' })).toHaveAttribute('href', '/inventory/suppliers');
  expect(screen.getByRole('link', { name: 'Supplier Invoice' })).toHaveAttribute('href', '/inventory/supplier-invoices');
  expect(screen.queryByRole('link', { name: 'Items' })).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Purchase Orders' })).toHaveAttribute('href', '/inventory/purchase-orders');
  expect(screen.getByRole('link', { name: 'Stock In' })).toHaveAttribute('href', '/inventory/stock-in');
  expect(screen.getByRole('link', { name: 'Stock Out' })).toHaveAttribute('href', '/inventory/stock-out');
  expect(screen.getByRole('link', { name: 'Purchase Requests' })).toHaveAttribute('href', '/inventory/purchase-requests');
  expect(screen.getByRole('link', { name: 'Purchase Quotation' })).toHaveAttribute('href', '/inventory/quotations');
  const purchaseLinkLabels = Array.from(document.querySelectorAll('#purchase-submenu a')).map((link) => link.textContent);
  expect(purchaseLinkLabels).toEqual([
    'Purchase Orders',
    'Purchase Requests',
    'Purchase Quotation',
  ]);
  expect(screen.queryByRole('link', { name: 'Orders' })).not.toBeInTheDocument();

  fireEvent.click(purchaseToggle);
  expect(purchaseToggle).toHaveAttribute('aria-expanded', 'false');
  expect(screen.queryByRole('link', { name: 'Purchase Orders' })).not.toBeInTheDocument();
  fireEvent.click(inventoryToggle);
  expect(screen.queryByRole('link', { name: 'Inventory Stock' })).not.toBeInTheDocument();
  fireEvent.click(inventoryToggle);
  expect(screen.getByRole('button', { name: 'Supplier' })).toHaveAttribute('aria-expanded', 'false');
  expect(screen.getByRole('button', { name: 'Stock' })).toHaveAttribute('aria-expanded', 'false');
});

test.each([
  ['/inventory/stock-in', 'Stock In', 'Record Stock In', 'Record stock in'],
  ['/inventory/stock-out', 'Stock Out', 'Record Stock Out', 'Record stock out'],
])('opens the %s inventory submenu', async (path, title, actionLabel, actionHeading) => {
  localStorage.setItem(
    'user',
    JSON.stringify({ name: 'Admin', email: 'admin@easyprocure.com', role: 'Admin', password: 'admin' })
  );
  window.history.pushState({}, '', path);

  render(<App />);

  expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Actions' }));
  fireEvent.click(screen.getByRole('menuitem', { name: actionLabel }));
  expect(screen.getByRole('heading', { name: actionHeading })).toBeInTheDocument();
});

test('admin can remove a menu from a role', () => {
  render(
    <InventoryProvider>
      <Settings user={{ name: 'Admin', role: 'Admin' }} setUser={jest.fn()} />
    </InventoryProvider>
  );

  fireEvent.click(screen.getByRole('button', { name: 'Staff' }));
  const purchaseOrdersMenu = screen.getByLabelText('Purchase Orders');
  expect(purchaseOrdersMenu).toBeChecked();
  fireEvent.click(purchaseOrdersMenu);

  expect(screen.getByLabelText('Purchase Orders')).not.toBeChecked();
  expect(JSON.parse(localStorage.getItem('roleMenuPermissions')).Staff).not.toContain('/inventory/purchase-orders');
});

test('admin can delete a local user without it returning on login', () => {
  const admin = { name: 'Admin', email: 'admin@easyprocure.com', role: 'Admin' };
  const other = { name: 'Other user', email: 'lucas.obadoh@easyprocure.com', role: 'Staff' };
  localStorage.setItem('users', JSON.stringify([admin, other]));
  const confirm = jest.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
  const { unmount } = render(<InventoryProvider><Settings user={admin} setUser={jest.fn()} /></InventoryProvider>);

  expect(screen.getByRole('button', { name: 'Delete Admin' })).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'Delete Other user' }));
  expect(screen.getByText('Other user')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Delete Other user' }));
  expect(screen.queryByText('Other user')).not.toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('users'))).toEqual([admin]);
  confirm.mockRestore();
  unmount();

  render(<App />);
  expect(screen.getByText(/Administrator login/i)).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('users')).some((entry) => entry.email === other.email)).toBe(false);
});

test('non-admin users cannot manage users', () => {
  render(<InventoryProvider><Settings user={{ name: 'Staff', role: 'Staff' }} setUser={jest.fn()} /></InventoryProvider>);
  expect(screen.queryByRole('heading', { name: 'Manage Users' })).not.toBeInTheDocument();
});

test('saving a profile preserves the signed-in account identity', () => {
  const user = { name: 'Admin', email: 'admin@example.com', role: 'Admin' };
  localStorage.setItem('users', JSON.stringify([user]));
  const setUser = jest.fn();
  const alert = jest.spyOn(window, 'alert').mockImplementation(() => {});
  render(<InventoryProvider><Settings user={user} setUser={setUser} /></InventoryProvider>);
  fireEvent.click(screen.getByRole('button', { name: 'Save Profile' }));
  expect(setUser).toHaveBeenCalledWith(expect.objectContaining({ email: user.email }));
  alert.mockRestore();
});

test('settings subfolders retain access restrictions and update local account preferences', () => {
  const user = { name: 'Person', email: 'person@example.com', role: 'Staff', password: 'old-password' };
  localStorage.setItem('users', JSON.stringify([user]));
  localStorage.setItem('user', JSON.stringify(user));
  window.history.pushState({}, '', '/settings/privacy');
  const { unmount } = render(<App />);
  expect(screen.getByRole('button', { name: /Settings/ })).toHaveAttribute('aria-expanded', 'true');
  fireEvent.change(screen.getByLabelText('Current password'), { target: { value: 'wrong' } });
  fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'new-password' } });
  fireEvent.change(screen.getByLabelText('Confirm new password'), { target: { value: 'new-password' } });
  fireEvent.click(screen.getByRole('button', { name: 'Change password' }));
  expect(screen.getByRole('status')).toHaveTextContent('current password is incorrect');
  fireEvent.change(screen.getByLabelText('Current password'), { target: { value: 'old-password' } });
  fireEvent.click(screen.getByRole('button', { name: 'Change password' }));
  expect(screen.getByRole('status')).toHaveTextContent('Password updated successfully');
  expect(JSON.parse(localStorage.getItem('users'))[0].password).toBe('new-password');
  fireEvent.click(screen.getByRole('link', { name: 'Accessibility' }));
  fireEvent.change(screen.getByLabelText('Contrast'), { target: { value: 'high' } });
  expect(document.querySelector('.app-shell')).toHaveClass('contrast-high');
  fireEvent.click(screen.getByRole('link', { name: 'Appearance' }));
  fireEvent.change(screen.getByLabelText('Font'), { target: { value: 'georgia' } });
  expect(document.querySelector('.app-shell')).toHaveClass('font-georgia');
  unmount();
  window.history.replaceState({}, '', '/');
}, 30000);

test('settings subfolders cannot bypass settings menu permissions', () => {
  localStorage.setItem('user', JSON.stringify({ name: 'Staff', email: 'staff@example.com', role: 'Staff' }));
  localStorage.setItem('roleMenuPermissions', JSON.stringify({ Staff: ['/inventory/dashboard'] }));
  window.history.pushState({}, '', '/settings/privacy');
  const { unmount } = render(<App />);
  expect(screen.getByRole('alert')).toHaveTextContent('Your role does not have permission');
  unmount();
  window.history.replaceState({}, '', '/');
});

test('theme preferences follow each account across pages and browser reloads', () => {
  const firstUser = { name: 'First', email: 'first@example.com', role: 'Staff' };
  const secondUser = { name: 'Second', email: 'second@example.com', role: 'Staff' };
  localStorage.setItem('user', JSON.stringify(firstUser));
  window.history.pushState({}, '', '/settings/appearance');
  const first = render(<App />);
  expect(screen.getByLabelText('Color theme')).toHaveValue('white');
  for (const color of ['navy', 'teal', 'orange', 'red', 'pink', 'slate']) {
    fireEvent.change(screen.getByLabelText('Color theme'), { target: { value: color } });
    expect(first.container.querySelector('.app-shell')).toHaveClass(`theme-${color}`);
    expect(localStorage.getItem('user-theme:local:email:first@example.com')).toBe(color);
  }
  fireEvent.change(screen.getByLabelText('Color theme'), { target: { value: 'green' } });
  expect(first.container.querySelector('.app-shell')).toHaveClass('theme-green');
  fireEvent.click(screen.getByRole('link', { name: /Support/ }));
  expect(first.container.querySelector('.app-shell')).toHaveClass('theme-green');
  first.unmount();

  localStorage.setItem('user', JSON.stringify(secondUser));
  window.history.pushState({}, '', '/settings/appearance');
  const second = render(<App />);
  expect(screen.getByLabelText('Color theme')).toHaveValue('white');
  fireEvent.change(screen.getByLabelText('Color theme'), { target: { value: 'purple' } });
  expect(second.container.querySelector('.app-shell')).toHaveClass('theme-purple');
  second.unmount();

  localStorage.setItem('user', JSON.stringify(firstUser));
  const restored = render(<App />);
  expect(screen.getByLabelText('Color theme')).toHaveValue('green');
  expect(restored.container.querySelector('.app-shell')).toHaveClass('theme-green');
  restored.unmount();
  window.history.replaceState({}, '', '/');
}, 30000);

test('chart colors change only when needed to contrast with the theme', () => {
  const luminance = (hex) => [1, 3, 5].map((index) => {
    const channel = parseInt(hex.slice(index, index + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }).reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
  const orange = '#d97706';
  expect(chartColor(orange, getTheme('green').surface)).toBe(orange);
  expect(chartColor(orange, getTheme('navy').surface)).not.toBe(orange);
  expect(chartColor('#2563eb', getTheme('navy').surface)).toBe('#2563eb');
  for (const { surface } of THEMES) {
    for (const original of ['#2563eb', '#0f766e', '#d97706', '#7c3aed', '#db2777', '#0891b2', '#a5b4fc', '#f59e0b', '#dc2626']) {
      expect((luminance(surface) + 0.05) / (luminance(chartColor(original, surface)) + 0.05)).toBeGreaterThanOrEqual(3);
    }
  }
});

test('restricted roles cannot open a menu through its direct URL', async () => {
  localStorage.setItem(
    'user',
    JSON.stringify({ name: 'Staff', email: 'staff@example.com', role: 'Staff' })
  );
  localStorage.setItem(
    'roleMenuPermissions',
    JSON.stringify({ Staff: ['/inventory/dashboard'] })
  );
  window.history.pushState({}, '', '/inventory/purchase-orders');

  render(<App />);

  expect(await screen.findByText(/your role does not have permission to view this menu/i)).toBeInTheDocument();
});

test('allows a user to reset their password using an emailed verification code', async () => {
  const originalFetch = global.fetch;
  const fetchMock = jest.fn()
    .mockResolvedValueOnce({ ok: true, json: async () => ({ message: 'Code sent' }) })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ message: 'Email verified' }) });
  global.fetch = fetchMock;

  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: /forgot your password/i }));
  fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'admin@easyprocure.com' } });
  fireEvent.click(screen.getByRole('button', { name: /send code/i }));

  expect(await screen.findByLabelText(/verification code/i)).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText(/verification code/i), { target: { value: '123456' } });
  fireEvent.change(screen.getByLabelText(/^new password$/i), { target: { value: 'newpassword123' } });
  fireEvent.change(screen.getByLabelText(/confirm new password/i), { target: { value: 'newpassword123' } });
  fireEvent.click(screen.getByRole('button', { name: /reset password/i }));

  expect(await screen.findByText(/password reset complete/i)).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledTimes(2);

  fireEvent.change(screen.getByLabelText(/login/i), { target: { value: 'admin@easyprocure.com' } });
  fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'newpassword123' } });
  fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

  expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
  if (originalFetch) global.fetch = originalFetch;
  else delete global.fetch;
});

test('allows an authenticated user to add an inventory item', () => {
  const setInventory = jest.fn();

  render(<Inventory inventory={[]} setInventory={setInventory} user={{ name: 'Admin' }} searchTerm="" />);

  fireEvent.change(screen.getByPlaceholderText('Item'), { target: { value: 'ADSS Cable' } });
  fireEvent.change(screen.getByPlaceholderText('Description'), { target: { value: 'Main feeder cable' } });
  fireEvent.change(screen.getByPlaceholderText('Quantity'), { target: { value: '10' } });
  fireEvent.change(screen.getByPlaceholderText('UOM'), { target: { value: 'Meters' } });
  fireEvent.change(screen.getByPlaceholderText('Amount'), { target: { value: '120' } });
  fireEvent.change(screen.getByPlaceholderText('Supplier'), { target: { value: 'Nexcom' } });
  fireEvent.change(screen.getByPlaceholderText('Category'), { target: { value: 'ADSS Cables' } });
  fireEvent.change(document.querySelector('input[name="date"]'), { target: { value: '2026-07-03' } });
  fireEvent.click(screen.getByRole('button', { name: /add item/i }));

  expect(setInventory).toHaveBeenCalled();
  expect(screen.getByText(/added adss cable to inventory/i)).toBeInTheDocument();
});

test('shows the bulk actions menu when inventory rows are selected', () => {
  const setInventory = jest.fn();
  render(
    <Inventory
      inventory={[{ item: 'ADSS Cable', quantity: 5, uom: 'Meters', amount: 120, supplier: 'Nexcom', date: '2026-07-03', description: 'Cable', category: 'ADSS Cables' }]}
      setInventory={setInventory}
      user={{ name: 'Admin' }}
      searchTerm=""
    />
  );

  fireEvent.click(screen.getAllByRole('checkbox')[1]);
  fireEvent.click(screen.getByRole('button', { name: /actions/i }));

  expect(screen.getByText(/edit/i)).toBeInTheDocument();
  expect(screen.getByText(/export/i)).toBeInTheDocument();
  expect(screen.getByText(/share/i)).toBeInTheDocument();
  expect(screen.getByText(/delete/i)).toBeInTheDocument();
});
