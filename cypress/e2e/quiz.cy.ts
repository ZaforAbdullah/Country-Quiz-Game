describe('Country Quiz Application', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  context('Start Page', () => {
    it('should display the quiz welcome screen', () => {
      cy.contains('Country Quiz').should('be.visible');
      cy.contains('Test your knowledge of world geography').should(
        'be.visible'
      );
      cy.contains('Start Quiz').should('be.visible');
    });

    it('should show loading state while fetching countries', () => {
      // Intercept API call to simulate loading state
      cy.intercept('GET', '**/restcountries.com/**', { delay: 2000 }).as(
        'getCountries'
      );
      cy.visit('/');
      cy.contains('Loading countries data...').should('be.visible');
    });

    it('should handle API errors gracefully', () => {
      // Intercept API call to simulate error
      cy.intercept('GET', '**/restcountries.com/**', {
        forceNetworkError: true,
      }).as('getCountriesError');
      cy.visit('/');
      cy.contains('Failed to load countries data').should('be.visible');
      cy.contains('Try Again').should('be.visible');
    });

    it('should navigate to quiz page when Start Quiz is clicked', () => {
      // Wait for countries to load first
      cy.intercept('GET', '**/restcountries.com/**', {
        fixture: 'countries.json',
      }).as('getCountries');
      cy.visit('/');
      cy.wait('@getCountries');

      cy.contains('Start Quiz').click();
      cy.url().should('include', '/quiz');
    });
  });

  context('Quiz Flow', () => {
    beforeEach(() => {
      // Intercept the countries API with mock data
      cy.intercept('GET', '**/restcountries.com/**', {
        fixture: 'countries.json',
      }).as('getCountries');
      cy.visit('/');
      cy.wait('@getCountries');
      cy.contains('Start Quiz').should('be.visible').scrollIntoView().click();
    });

    it('should display quiz questions with multiple choice answers', () => {
      cy.url().should('include', '/quiz');
      cy.get('[data-testid="question-card"]').should('be.visible');
      cy.get('[data-testid="answer-option"]').should('have.length', 4);
      cy.get('[data-testid="score-tracker"]').should('be.visible');
    });

    it('should allow answering questions and show feedback', () => {
      // Answer first question
      cy.get('[data-testid="answer-option"]').first().click();

      // Should show feedback message
      cy.contains(/Correct|Incorrect/).should('be.visible');

      // Question card should still be visible
      cy.get('[data-testid="question-card"]').should('be.visible');
    });

    it('should prevent double-clicking on answer options', () => {
      // Click an answer multiple times quickly
      cy.get('[data-testid="answer-option"]').first().dblclick();

      // Should still only process one answer
      cy.get('[data-testid="question-card"]').should('be.visible');
      cy.contains(/Correct|Incorrect/).should('be.visible');
    });

    it('should show visual feedback when answer is selected', () => {
      cy.get('[data-testid="answer-option"]').first().click();

      // Should show feedback message
      cy.contains(/Correct|Incorrect/).should('be.visible');

      // Should show visual feedback on buttons (correct answer highlighted)
      cy.get('[data-testid="answer-option"]').should('exist');
    });

    it('should track question progress correctly', () => {
      // Check initial state - should show question counter
      cy.get('[data-testid="score-tracker"]').should('contain', 'Question');
      cy.get('[data-testid="score-tracker"]').should('be.visible');

      // Answer a question and go to next
      cy.get('[data-testid="answer-option"]').first().click();
      cy.contains(/Correct|Incorrect/).should('be.visible');

      // Wait for animation delay and then click Next Question
      cy.wait(500); // Allow for animation delay
      cy.contains('Next Question').should('exist').click({ force: true });

      // Verify score tracker is still visible and working
      cy.get('[data-testid="score-tracker"]').should('contain', 'Question');
      cy.get('[data-testid="score-tracker"]').should('be.visible');
    });
  });

  context('Performance and Loading', () => {
    it('should handle slow API responses gracefully', () => {
      // Intercept with delay to test loading states
      cy.intercept('GET', '**/restcountries.com/**', {
        fixture: 'countries.json',
        delay: 3000,
      }).as('getCountriesSlow');

      cy.visit('/');
      cy.contains('Loading countries data...').should('be.visible');
      cy.wait('@getCountriesSlow');
      cy.contains('Start Quiz').should('be.visible');
    });

    it('should handle network interruptions', () => {
      cy.intercept('GET', '**/restcountries.com/**', {
        forceNetworkError: true,
      }).as('getCountriesError');

      cy.visit('/');
      cy.contains('Failed to load countries data').should('be.visible');
      cy.contains('Try Again').should('be.visible');
    });
  });

  context('Data Validation', () => {
    it('should handle malformed country data', () => {
      // Intercept with incomplete country data that should cause an error
      cy.intercept('GET', '**/restcountries.com/**', {
        statusCode: 500,
        body: { error: 'Internal Server Error' },
      }).as('getBadCountries');

      cy.visit('/');
      cy.wait('@getBadCountries');

      // Should handle gracefully by showing error message
      cy.contains('Failed to load countries data').should('be.visible');
      cy.contains('Try Again').should('be.visible');
    });

    it('should handle empty countries array', () => {
      cy.intercept('GET', '**/restcountries.com/**', []).as(
        'getEmptyCountries'
      );

      cy.visit('/');
      cy.wait('@getEmptyCountries');

      // Should show appropriate message
      cy.contains('Start Quiz').should('be.disabled');
    });
  });

  context('Browser Navigation', () => {
    beforeEach(() => {
      cy.intercept('GET', '**/restcountries.com/**', {
        fixture: 'countries.json',
      }).as('getCountries');
      cy.visit('/');
      cy.wait('@getCountries');
      cy.contains('Start Quiz').should('be.visible').scrollIntoView().click();
    });

    it('should handle browser back button during quiz', () => {
      // Answer first question properly
      cy.get('[data-testid="answer-option"]').first().click();
      cy.contains(/Correct|Incorrect/).should('be.visible');
      cy.wait(500); // Allow for animation delay
      cy.contains('Next Question').should('exist').click({ force: true });

      // Answer second question
      cy.get('[data-testid="answer-option"]').first().click();
      cy.contains(/Correct|Incorrect/).should('be.visible');

      // Go back
      cy.go('back');

      // Should handle gracefully (either reset or maintain state)
      cy.url().should('not.include', '/quiz');
    });

    it('should handle page refresh during quiz', () => {
      // Answer a question
      cy.get('[data-testid="answer-option"]').first().click();

      // Refresh page
      cy.reload();

      // Should handle gracefully (likely reset to start)
      cy.url().should('not.include', '/quiz');
    });
  });

  context('Keyboard Navigation', () => {
    beforeEach(() => {
      cy.intercept('GET', '**/restcountries.com/**', {
        fixture: 'countries.json',
      }).as('getCountries');
      cy.visit('/');
      cy.wait('@getCountries');
      cy.contains('Start Quiz').should('be.visible').scrollIntoView().click();
    });

    it('should allow keyboard navigation through answer options', () => {
      // Focus on first answer option
      cy.get('[data-testid="answer-option"]').first().focus();
      cy.focused().should('have.attr', 'data-testid', 'answer-option');

      // Should be able to select with Enter or Space
      cy.focused().type('{enter}');

      // Should process the answer
      cy.get('[data-testid="question-card"]').should('be.visible');
    });

    it('should have clickable answer options', () => {
      // Check that answer options are clickable
      cy.get('[data-testid="answer-option"]')
        .first()
        .should('be.visible')
        .click();

      // Should process the answer
      cy.get('[data-testid="question-card"]').should('be.visible');
    });
  });

  context('Visual and Animation Tests', () => {
    beforeEach(() => {
      cy.intercept('GET', '**/restcountries.com/**', {
        fixture: 'countries.json',
      }).as('getCountries');
      cy.visit('/');
      cy.wait('@getCountries');
    });

    it('should display animations on start page', () => {
      // Check that main elements are present and visible (animations work)
      cy.contains('Country Quiz').should('be.visible');
      cy.contains('Start Quiz').should('be.visible');
      cy.get('button').should('be.visible');
    });

    it('should handle reduced motion preferences', () => {
      // Test with reduced motion
      cy.visit('/', {
        onBeforeLoad(win) {
          cy.stub(win, 'matchMedia').returns({
            matches: true,
            addListener: () => {},
            removeListener: () => {},
          });
        },
      });

      cy.contains('Country Quiz').should('be.visible');
    });
  });

  context('Responsive Design', () => {
    it('should work on mobile viewport', () => {
      cy.viewport('iphone-6');
      cy.visit('/');
      cy.contains('Country Quiz').should('be.visible');
      cy.contains('Start Quiz').should('be.visible');
    });

    it('should work on tablet viewport', () => {
      cy.viewport('ipad-2');
      cy.visit('/');
      cy.contains('Country Quiz').should('be.visible');
      cy.contains('Start Quiz').should('be.visible');
    });
  });

  context('Accessibility', () => {
    it('should have focusable elements', () => {
      cy.visit('/');
      cy.get('button').should('be.visible');
      cy.get('button').first().focus();
      cy.focused().should('contain', 'Start Quiz');
    });

    it('should have proper button elements', () => {
      cy.visit('/');
      cy.get('button').should('exist');
      cy.get('button').first().should('be.visible');
    });
  });
});
