# Contributions

Each member's entry. Links point to merged pull requests.

## Alex
- What I built: borrow request tracking and the complete book API from my week 1 to 5 work, which became the base project; Jest ESM configuration, mocked-provider unit specs and e2e suites (books role checks, borrow flow); borrow request screens (request button, My Requests, librarian page); the librarian book manager with soft delete, server-side cover resolution, server-side sorting, and action feedback; a read-only librarian bookings page; catalogue pagination, button and sort styling, and the password visibility toggle; Prisma migrations for borrow requests, soft delete and coverUrl, and a seed refreshed with valid ISBNs; deployment (Supabase database, Render API, Vercel client), repo setup, branch rules, DEPLOYMENT.md, README, and screenshots; production debugging and conflict-resolution fixes after integration merges
- Pull requests and commits:
  0. [Base project import (api and client), direct commit](https://github.com/23-SE/library-management-system/commit/edc8041)
  1. [#1 chore: add render config, explicit dotenv, restrict CORS](https://github.com/23-SE/library-management-system/pull/1).
  2. [#2 Fix Prisma command in the Render build](https://github.com/23-SE/library-management-system/pull/2)
  3. [#3 Deployment and contributions docs](https://github.com/23-SE/library-management-system/pull/3)
  4. [#4 docs/readme title](https://github.com/23-SE/library-management-system/pull/4)
  5. [#6 test: e2e role checks for books routes](https://github.com/23-SE/library-management-system/pull/6)
  6. [#15 docs: features list and screenshots](https://github.com/23-SE/library-management-system/pull/15)
  7. [#16 fix/unknown routes](https://github.com/23-SE/library-management-system/pull/16)
  8. [#17 fix(client): remove dead AuthProvider and duplicate ReadingListProvider](https://github.com/23-SE/library-management-system/pull/17)
  9. [#18 fix(client): read books from the paginated response and request 50 per page](https://github.com/23-SE/library-management-system/pull/18)
  10. [#19 docs: refresh screenshots with covers and reviews](https://github.com/23-SE/library-management-system/pull/19)
  11. [#22 Borrow request UI and borrow flow e2e test](https://github.com/23-SE/library-management-system/pull/22)
  12. [#23 feat: style action buttons and sort control; load covers by ISBN](https://github.com/23-SE/library-management-system/pull/23)
  13. [#24 feat: librarian book management, soft delete, covers resolved on write](https://github.com/23-SE/library-management-system/pull/24)
  14. [#25 fix: restore book cover loading](https://github.com/23-SE/library-management-system/pull/25)
  15. [#31 feat(client): add server-side sort and action feedback to Manage Books](https://github.com/23-SE/library-management-system/pull/31)
  16. [#32 feat(client): add read-only librarian bookings page](https://github.com/23-SE/library-management-system/pull/32)
  17. [#33 fix(client): remove stray conflict branch name in index.css](https://github.com/23-SE/library-management-system/pull/33) (fixes the Vercel build break introduced when #29 merged with a failing check)
- Also contributed fixes and reviews on teammate PRs [#27](https://github.com/23-SE/library-management-system/pull/27) (test isolation), [#28](https://github.com/23-SE/library-management-system/pull/28) (space booking date format and API fallback), and [#29](https://github.com/23-SE/library-management-system/pull/29) (BookDetail cover rendering).

- What I would improve: add frontend component tests and booking/borrow cancellation flows. Earlier in the project I merged #2, #16, #17, #18, and #22 without an approving review when no teammate was available: #2, #16, #17, and #18 were fixes, and #22 (borrow request UI and e2e test) was a feature PR. Branch protection with required approvals is now enforced.

## Grace
  - **What I built:**
  - Implemented the Reading List feature, allowing users to add and remove books from their personal collection.
  - Added local storage persistence so saved books remain available after refreshing the page.
  - Created the Reading List page with empty-state messaging, saved-book display, and a clear-list option.
  - Improved the navigation bar with active page indicators and a live Reading List counter.
  - Improved book cards with availability information and links to book details.
  - Improved the home page with search and genre filtering.
  - Updated the book details page with loading and error handling.
  - Added and refined frontend styling, including responsive layouts.
  - Updated the client `.gitignore`.
  - Implemented the Book Reviews and Star Ratings feature, allowing authenticated users to rate books from 1 to 5 stars and submit written reviews.
  - Developed backend review endpoints for retrieving and submitting reviews.
  - Added validation to ensure ratings are between 1 and 5 and comments do not exceed 1,000 characters.
  - Prevented users from submitting multiple reviews for the same book.
  - Implemented average rating and total review calculations.
  - Integrated reviews into the frontend Book Details page, including review forms, star ratings and reader comments.
  - Added book cover thumbnails using the Open Library API, with fallback images when covers are unavailable.
  - Updated the application branding to SilentSE23 Library, including the navigation bar, browser title and favicon.

- **Pull requests / commits:**
  - Branch: `feature/readingList-Grace`/ `feature/book-reviews-Grace`
  - Commit: `248d383`/ `726d5ba`
  - Message: `feat: implement reading list and improve library UI`/ `feat: add book reviews, ratings and thumbnails`
  - Pull requests: [#5](https://github.com/23-SE/library-management-system/pull/5), [#8](https://github.com/23-SE/library-management-system/pull/8), [#26 feat: add sorting and request action feedback](https://github.com/23-SE/library-management-system/pull/26)

- **What I would improve:**
  - Add automated tests for Reading List functionality.
  - Improve accessibility and keyboard navigation.
  - Integrate the Reading List with the backend so saved books can be synchronised across devices.
  - Add more user feedback when books are added to or removed from the list.
  - Improve automated testing for authentication, review submission and duplicate-review prevention.
  - Add pagination and filtering for books and reviews.

## Gilton

- **What I built:**
  - Designed and implemented the relational database schema using Prisma ORM and Supabase PostgreSQL.
  - Modelled the core entities (User, Book and Genre), including the Role enum (PATRON and LIBRARIAN).
  - Established relationships between Book and Genre using foreign keys and Prisma relations.
  - Migrated the Prisma schema to the hosted Supabase PostgreSQL database.
  - Developed and executed a seed script containing at least four genres and fifteen books.
  - Integrated Prisma with NestJS by implementing PrismaService for database connectivity.
  - Documented database schema decisions and the rationale behind the relational data model in the README and `docs/schema-design.md`.

- **Pull requests / commits:**
  - Branch: `feat/design-and-migration-of-schema`
  - Prisma schema design and implementation.
  - Database migrations and seeding.
  - NestJS Prisma integration.
  - README schema documentation and `docs/schema-design.md`.
  - Pull requests: [#20 feat/design-and-migration-of-schema](https://github.com/23-SE/library-management-system/pull/20), [#27 test: cover bookings and archived book behavior](https://github.com/23-SE/library-management-system/pull/27)

- **What I would improve:**
  - Add automated tests for database operations and relationships.
  - Improve migration rollback and recovery procedures.
  - Optimise database queries and indexing as the application grows.

## Kelly

- **What I built:**
  - Integrated the Frontend (Library Catalog & Search) into the main team project.
  - Developed the `HomePage` routing, managed search state, and implemented genre filtering.
  - Built the `BookGrid` component featuring fetch logic, skeleton loading states, and graceful error/empty states.
  - Implemented the `SearchBar` with a 400ms debounce to optimize API calls during user input.
  - Created the `BookCard` component for rendering individual book details and availability.
  - Added responsive styling and applied the `@keyframes pulse` animation for the skeleton loading UI.
  - Resolved complex Git merge conflicts across `App.jsx`, `main.jsx`, and `index.css` to successfully integrate the frontend with the team's backend auth flow.
  - Wired the "Book a Space" form to the backend API, handling auth tokens, conflict errors (409), and validation (PR #28).
  - Used the shared BookCover component on the book detail page (PR #29).

- **Pull requests / commits:**
  - Branches: `feature/kelly-catalog`, `feat/wire-space-booking`, `feat/book-cover-component`
  - Pull requests:
    - [PR #7: Feature/kelly catalog](https://github.com/23-SE/library-management-system/pull/7)
    - [PR #28: feat: wire space booking](https://github.com/23-SE/library-management-system/pull/28)
    - [PR #29: feat: book cover component](https://github.com/23-SE/library-management-system/pull/29)
  - Key commits:
    - `feat: integrate frontend catalog and search`
    - `fix: clean up main.jsx and App.jsx routing`
    - `fix: resolve merge conflicts and clean duplicate code`
    - `feat: wire space booking form to backend API`

- **What I would improve:**
  - Add automated unit and E2E tests specifically for the search and genre filter flows.
  - Implement backend sorting so the frontend doesn't have to handle sorting client-side.
  - Enhance the skeleton loading UI by matching the exact dimensions of the `BookCard` to reduce layout shift.
  - Add a caching mechanism for the catalog data to reduce redundant API requests when switching between genres.
