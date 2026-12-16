
/* Imports the tools needed to test the navigation bar */
import React from 'react';
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Navbar from '../src/components/Navbar';

/* Creates a shared mock authentication state */
const mocks = vi.hoisted(() => ({
  authState: {
    user: null,
    loading: false,
    logout: vi.fn()
  }
}));

/* Mocks the exact authentication module used by Navbar */
vi.mock('../src/context/useAuth', () => ({
  useAuth: () => mocks.authState
}));

/* Resets the mock authentication information before each test */
beforeEach(() => {
  mocks.authState.user = null;
  mocks.authState.loading = false;
  mocks.authState.logout = vi.fn().mockResolvedValue(undefined);

  /* Sets a desktop screen width for the navigation tests */
  window.innerWidth = 1200;
});

/* Renders the Navbar with temporary pages for navigation testing */
const renderNavbar = () => {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Navbar />

      {/* Provides temporary routes to test navigation destinations */}
      <Routes>
        <Route path="/" element={<h1>Home Page</h1>} />
        <Route path="/AboutUs" element={<h1>About Us Page</h1>} />
        <Route path="/FindRecipes" element={<h1>Find Recipes Page</h1>} />
        <Route path="/SignIn" element={<h1>Sign In Page</h1>} />
        <Route path="/UserProfile" element={<h1>Profile Page</h1>} />
        <Route path="/Favourites" element={<h1>Favourites Page</h1>} />
      </Routes>
    </MemoryRouter>
  );
};

/* Tests the navigation links and authentication options */
describe('Navbar Navigation Tests', () => {

  test('Logo link should return users to the homepage', () => {
    renderNavbar();

    fireEvent.click(screen.getByRole('link', { name: 'Company Logo' }));

    expect(screen.getByRole('heading', { name: 'Home Page' })).toBeInTheDocument();
  });

  test('Home link should open the homepage', () => {
    renderNavbar();

    fireEvent.click(screen.getByRole('link', { name: 'Home' }));

    expect(screen.getByRole('heading', { name: 'Home Page' })).toBeInTheDocument();
  });

  test('About Us link should open the About Us page', () => {
    renderNavbar();

    fireEvent.click(screen.getByRole('link', { name: 'About Us' }));

    expect(screen.getByRole('heading', { name: 'About Us Page' })).toBeInTheDocument();
  });

  test('Find Recipes link should open the recipe page', () => {
    renderNavbar();

    fireEvent.click(screen.getByRole('link', { name: 'Find Recipes' }));

    expect(screen.getByRole('heading', { name: 'Find Recipes Page' })).toBeInTheDocument();
  });

  test('Sign In options should appear when the user is logged out', () => {
    mocks.authState.user = null;
    mocks.authState.loading = false;

    renderNavbar();

    /* Checks that the desktop Sign In link appears */
    const desktopSignIn = screen.getByRole('link', {
      name: /sign in/i
    });

    expect(desktopSignIn).toHaveAttribute('href', '/SignIn');

    /* Checks that the mobile Sign In link appears */
    const mobileSignIn = screen.getByText('Sign In', {
      selector: 'a.nav-links-mobile'
    });

    expect(mobileSignIn).toHaveAttribute('href', '/SignIn');
  });

  test('Sign In button should open the login page', () => {
    renderNavbar();

    fireEvent.click(screen.getByRole('link', { name: 'SIGN IN' }));

    expect(screen.getByRole('heading', { name: 'Sign In Page' })).toBeInTheDocument();
  });

  test('Profile and Favourites links should not appear when logged out', () => {
    renderNavbar();

    expect(screen.queryByRole('link', { name: 'My Profile' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Favourites' })).not.toBeInTheDocument();
  });

  test('User name, Profile and Favourites links should appear when logged in', () => {
    /* Simulates a user who is already logged in */
    mocks.authState.user = {
      user_id: 101,
      first_name: 'Test'
    };

    renderNavbar();

    expect(screen.getByRole('button', { name: /Hi, Test/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'My Profile' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Favourites' })).toBeInTheDocument();
  });

  test('My Profile link should open the user profile page', () => {
    mocks.authState.user = {
      user_id: 101,
      first_name: 'Test'
    };

    renderNavbar();

    fireEvent.click(screen.getByRole('link', { name: 'My Profile' }));

    expect(screen.getByRole('heading', { name: 'Profile Page' })).toBeInTheDocument();
  });

  test('Favourites link should open the favourites page', () => {
    mocks.authState.user = {
      user_id: 101,
      first_name: 'Test'
    };

    renderNavbar();

    fireEvent.click(screen.getByRole('link', { name: 'Favourites' }));

    expect(screen.getByRole('heading', { name: 'Favourites Page' })).toBeInTheDocument();
  });

  test('Logout option should appear when the user menu is opened', () => {
     mocks.authState.user = {
       first_name: 'Test'
     };
     mocks.authState.loading = false;

     renderNavbar();

     /* Opens the user dropdown */
     fireEvent.click(screen.getByRole('button', { name: /Hi, Test/i }));

     /* Checks that both mobile and dropdown Logout buttons are present */
     const logoutButtons = screen.getAllByRole('button', {
       name: /logout/i
     });

     expect(logoutButtons).toHaveLength(2);
  });

  test('Logout should call the logout function and return to the homepage', async () => {
    mocks.authState.user = {
      first_name: 'Test'
    };
    mocks.authState.loading = false;
    mocks.authState.logout.mockResolvedValue();

    renderNavbar();

    /* Opens the user dropdown */
    fireEvent.click(screen.getByRole('button', { name: /Hi, Test/i }));

    /* Selects the dropdown Logout button, not the mobile menu button */
    const logoutButtons = screen.getAllByRole('button', {
      name: /logout/i
    });

    fireEvent.click(logoutButtons[1]);

    /* Checks that the logout function was called */
    await waitFor(() => {
      expect(mocks.authState.logout).toHaveBeenCalled();
    });

    /* Checks that the user is returned to the homepage */
    expect(screen.getByRole('heading', { name: 'Home Page' })).toBeInTheDocument(); 
  });
});
