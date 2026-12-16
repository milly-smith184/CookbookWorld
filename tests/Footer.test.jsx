
/* Imports the tools needed to test the footer */
import React from 'react';
import { describe, test, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Footer from '../src/components/Footer';

/* Renders the Footer with test routes */
const renderFooter = () => {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Footer />

      {/* Provides test pages to check footer navigation */}
      <Routes>
        <Route path="/" element={<h1>Home Page</h1>} />
        <Route path="/Contact" element={<h1>Contact Page</h1>} />
        <Route path="/FAQ" element={<h1>FAQ Page</h1>} />
        <Route path="/HowItWorks" element={<h1>How It Works Page</h1>} />
      </Routes>
    </MemoryRouter>
  );
};

/* Tests the footer navigation links */
describe('Footer Navigation Tests', () => {

  test('Footer Contact link should open the Contact page', () => {
    renderFooter();

    fireEvent.click(screen.getByRole('link', { name: 'Contact' }));

    expect(screen.getByRole('heading', { name: 'Contact Page' })).toBeInTheDocument();
  });

  test('Footer FAQs link should open the FAQ page', () => {
    renderFooter();

    fireEvent.click(screen.getByRole('link', { name: 'FAQs' }));

    expect(screen.getByRole('heading', { name: 'FAQ Page' })).toBeInTheDocument();
  });

  test('Footer How It Works link should open the correct page', () => {
    renderFooter();

    fireEvent.click(screen.getByRole('link', { name: 'How it works' }));

    expect(screen.getByRole('heading', { name: 'How It Works Page' })).toBeInTheDocument();
  });

  test('Footer logo should return users to the homepage', () => {
    renderFooter();

    fireEvent.click(screen.getByRole('link', { name: /CBW/i }));

    expect(screen.getByRole('heading', { name: 'Home Page' })).toBeInTheDocument();
  });

  
test('Instagram links should open the correct external website in a new tab', () => {
  renderFooter();

  /* Checks both the text link and social media icon link */
  const links = screen.getAllByRole('link', { name: 'Instagram' });

  expect(links).toHaveLength(2);

  links.forEach((link) => {
    expect(link).toHaveAttribute('href', 'https://www.instagram.com/');
    expect(link).toHaveAttribute('target', '_blank');
  });
});

test('Facebook links should open the correct external website in a new tab', () => {
  renderFooter();

  /* Checks both the text link and social media icon link */
  const links = screen.getAllByRole('link', { name: 'Facebook' });

  expect(links).toHaveLength(2);

  links.forEach((link) => {
    expect(link).toHaveAttribute('href', 'https://www.facebook.com/');
    expect(link).toHaveAttribute('target', '_blank');
  });
});

test('YouTube links should open the correct external website in a new tab', () => {
  renderFooter();

  /* Checks both the text link and social media icon link */
  const links = screen.getAllByRole('link', { name: 'Youtube' });

  expect(links).toHaveLength(2);

  links.forEach((link) => {
    expect(link).toHaveAttribute('href', 'https://www.youtube.com/');
    expect(link).toHaveAttribute('target', '_blank');
  });
});

  test('TikTok link should open the correct external website in a new tab', () => {
    renderFooter();

    const link = screen.getByRole('link', { name: 'Tik Tok' });

    expect(link).toHaveAttribute('href', 'https://www.tiktok.com/');
    expect(link).toHaveAttribute('target', '_blank');
  });

  test('Footer should display the website copyright information', () => {
    renderFooter();

    expect(screen.getByText('CookbookWorld © 2026')).toBeInTheDocument();
  });

  test('Footer should display the newsletter subscription section', () => {
    renderFooter();

    expect(screen.getByText(/Join our newsletter/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Subscribe' })).toBeInTheDocument();
  });
});
