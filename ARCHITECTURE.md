# Application architecture

Last updated: 2026-12-02

## Direction

Use a **feature-first structure** with one Expo Router route tree and one shared
React Native codebase for iOS, Android, and web. Keep route definitions in
`src/app/`; put feature UI and behavior in `src/features/`; share only genuinely
cross-feature code from `src/components/`, `src/hooks/`, `src/constants/`,
`src/localization/`, `src/integrations/`, and `src/lib/`.

The current tree below describes what exists now. The recommended tree is the
target as the app grows; do not create empty folders until they have code to
own.

## Current source tree

```text
assets/                         Shared app images and icons
src/
  app/
    _layout.tsx                 Root stack and theme provider
    index.tsx                   Redirects the root URL to the login route
    (auth)/
      login.tsx                 Login route
      register.tsx              Empty placeholder; add a screen before linking to it
    (tabs)/
      _layout.tsx               Tab navigator route layout
      index.tsx                 Home tab route
      explore.tsx               Explore tab route
  components/
    app-tabs.tsx                Native tab bar
    app-tabs.web.tsx            Web tab bar
    animated-icon.tsx
    animated-icon.web.tsx
    external-link.tsx
    hint-row.tsx
    themed-text.tsx
    themed-view.tsx
    web-badge.tsx
    ui/
      collapsible.tsx
  constants/
    theme.ts                    Colors, fonts, and spacing tokens
  hooks/
    use-color-scheme.ts
    use-color-scheme.web.ts
    use-theme.ts
  global.css                    Web font variables
```

## Recommended feature-first tree

```text
src/
  app/                          Routing and navigator composition only
    _layout.tsx                 Root providers and stack
    index.tsx                   Root redirect or entry route
    (auth)/                     Routes without the main tab bar
      _layout.tsx               Optional auth-specific stack
      login.tsx                 Thin route wrapper for the auth login screen
      register.tsx              Thin route wrapper for registration
    (tabs)/                     Routes rendered inside the tab navigator
      _layout.tsx               Tab navigator
      index.tsx                 Thin route wrapper for Home
      explore.tsx               Thin route wrapper for Explore

  features/                     Feature-owned UI, state, and behavior
    auth/
      screens/
        login-screen.tsx
        register-screen.tsx
      components/               Auth-only form fields and buttons
      hooks/                    Auth-only hooks
      services/                 Sign-in, sign-out, and registration requests
      validation/               Auth form validation
      types.ts                  Auth feature types
    home/
      screens/
        home-screen.tsx
      components/
      hooks/
      services/
      types.ts
    explore/
      screens/
        explore-screen.tsx
      components/
      hooks/
      services/
      types.ts

  localization/                 Shared i18n setup and translation resources
    config.ts                   Locale, fallback, and interpolation setup
    language-detector.ts        Device/browser language detection
    resources.ts                Registers locale namespaces
    locales/
      en/
        common.json             App-wide labels and messages
        auth.json               Auth feature translations
        home.json               Home feature translations
      hi/
        common.json
        auth.json
        home.json

  integrations/                 Adapters around app-wide third-party SDKs
    analytics/
      client.ts                 Analytics SDK wrapper
      types.ts                  App-facing analytics event types
    notifications/
      client.ts                 Push notification SDK wrapper

  components/                   UI reused by multiple features
    ui/                         Buttons, fields, dialogs, loading indicators
    layout/                     Shared page containers and responsive layouts
  constants/                    Design tokens and app-wide constants
  hooks/                        Hooks that are useful across features
  lib/                          App-wide infrastructure
    api/                        Shared API client and request utilities
    storage/                    Shared persistence adapters
  types/                        Types shared across multiple features
  global.css                    Web-only global styles and font variables

assets/                         Shared static images, icons, and fonts
```

## What belongs where

### Screen vs. route group vs. feature

These terms describe different things:

- A **screen** is a user-facing page, such as Login or Register.
- A **route** is the Expo Router file/address that makes a screen navigable.
  For example, `src/app/(auth)/login.tsx` provides the Login route.
- A **route group** is a folder such as `(auth)` or `(tabs)` that organizes
  navigation and layouts. Parentheses mean the group name is not part of the
  URL. A route group is not, by itself, a feature.
- A **feature** is a user capability, with the screens and supporting code
  needed to implement it. Authentication is one feature that can include Login
  and Register screens, form validation, auth-specific components, and
  sign-in/register services.

The relationship is:

```text
Authentication feature
  ├─ Login screen       <- exposed by src/app/(auth)/login.tsx
  ├─ Register screen    <- exposed by src/app/(auth)/register.tsx
  ├─ Auth validation
  └─ Auth services
```

In the current app, the login screen UI is implemented directly inside its
route file. That is fine while the screen is small. As the feature grows, move
the screen UI and auth behavior into `src/features/auth/` and keep the route
file as a thin wrapper that renders the feature screen. The **Current source
tree** lists files that exist now; the **Recommended feature-first tree** is a
target structure to adopt as needed, not a claim that those folders already
exist.

### `src/app/`: routes, not feature implementation

Expo Router treats files under `src/app/` as routes or layouts. Keep these files
small: configure the navigator, read route parameters, and render the matching
feature screen. Avoid placing reusable components, API code, hooks, tests, or
types here, since those files can be interpreted as routes.

A route wrapper can re-export its feature screen:

```tsx
export { LoginScreen as default } from '@/features/auth/screens/login-screen';
```

Route groups such as `(auth)` and `(tabs)` organize navigation without adding
those names to the public URL. Use `(auth)` for sign-in and registration flows,
and `(tabs)` for screens that share the tab bar.

### `src/features/<feature>/`: code that changes together

Keep a feature's screens, feature-only components, hooks, API operations,
validation, and types together. For example, login form validation belongs in
`features/auth/validation/`, not in a general-purpose `utils/` directory.
Feature-specific UI should stay inside its feature even if it is reused by
several screens in that feature.

Only promote code to `src/components/`, `src/hooks/`, `src/lib/`, or `src/types/`
when it is genuinely shared across features. This keeps the shared layer small
and avoids coupling unrelated features.

### Localization

Keep localization configuration and locale resources in `src/localization/`.
Organize resources by locale and feature namespace, for example
`locales/en/auth.json` and `locales/hi/auth.json`. Use `common.json` only for
strings genuinely shared across features; keep feature text in its own
namespace instead of growing one large translation file.

Feature screens should request translated strings through the localization
API rather than embedding user-facing copy. Configure a default locale and
fallback behavior centrally. Use the localization library's pluralization and
interpolation features, and format dates, numbers, and currencies using the
active locale. Handle right-to-left layout as an explicit platform/UI
requirement rather than assuming translated text alone will mirror the app.

If translation resources become large or need independent loading, they can be
colocated under each feature's `locales/` directory and registered by
`src/localization/resources.ts`. Keep one clear resource-loading strategy; do
not maintain duplicate copies in both locations.

### Third-party integrations

Put adapters for SDKs used across the app in `src/integrations/<provider>/`.
For example, analytics screens should call the app's analytics adapter rather
than importing a vendor SDK directly. The adapter exposes app-level operations
and contains the vendor-specific imports, initialization, and platform
differences.

If a third-party SDK is used by only one feature, keep its adapter with that
feature, such as `features/checkout/services/providers/`. Feature services
should translate between the feature's business concepts and the provider
adapter; screens should not call SDK methods directly.

Do not put app-wide API clients or storage utilities in `integrations/` unless
they wrap a third-party SDK; those belong in `src/lib/`. Keep private
credentials out of source code and configure secrets through the build or
deployment environment. Before adopting a native SDK, verify Expo SDK
compatibility and whether it requires a development build.

### Cross-platform code

Start with one implementation using React Native components and styles. Keep
business logic and feature data shared. When a UI component or platform adapter
must differ, colocate platform variants using Expo's file suffixes, for example:

```text
features/explore/components/map-preview.tsx
features/explore/components/map-preview.web.tsx
features/explore/components/map-preview.native.tsx
```

Use the platform-neutral file as the shared implementation or fallback where
appropriate. Keep differences at the smallest boundary possible instead of
duplicating whole screens or creating separate `web/` and `mobile/` app trees.
The existing `app-tabs.tsx` / `app-tabs.web.tsx` pair is an example of a
platform-specific navigation UI.

### Shared infrastructure

- `constants/` contains design tokens and static app-wide values.
- `hooks/` contains hooks used across multiple features; feature-only hooks
  stay inside their feature.
- `lib/` contains infrastructure such as the shared API client or storage
  adapters, not feature-specific business rules.
- `assets/` at the repository root contains shared static assets. Keep
  feature-only assets beside their feature unless they need to be shared.
- Put tests beside their owning feature or in that feature's `__tests__/`
  directory, never in `src/app/`.

## Dependency direction

Keep dependencies flowing from routes toward feature logic and app services:

```text
src/app/ -> src/features/ -> shared UI/hooks/types, localization, and services
                                  ├─ src/lib/ for app-wide infrastructure
                                  └─ src/integrations/ -> third-party SDKs
```

Shared code and integrations must not import feature screens or routes. Features
should not import each other directly; move a truly shared contract or component
to the shared layer instead. This keeps features independently understandable
and reduces circular imports.

## Keeping this document current

Whenever a source file or directory is added, removed, renamed, or moved, update
the **Current source tree** in this document in the same change. When the
recommended structure or dependency rules change, update those sections too.
Do not list generated build output such as `.expo/` or `dist/` as application
source.
