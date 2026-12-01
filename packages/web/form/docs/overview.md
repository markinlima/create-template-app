# @web/form overview

`@web/form` is the form system of the web apps, built on
[TanStack Form](https://tanstack.com/form). It gives a form hook factory, the
`Form`, `Field` and `StepForm` compounds, and the built-in fields (text,
number, select, password, one-time code, crop image, and more).

## The problem it solves

Every form in the app needs the same things: a label linked to its control, an
error shown next to the field and read by screen readers, the focus moved to
the first invalid field on submit, a submit button that is disabled while the
form cannot be sent, and the same look for every input. Writing that in each
form drifts. `@web/form` puts it in one place and leaves the rules of each form
to the app.

## What it does

- Creates the app's form hooks (`useAppForm`, `withForm`) with the built-in
  fields, merged with the fields the app registers.
- Links every control to its `Field.label` and `Field.error` (ids and ARIA).
- Shows the submit error of a form (`Form.error`) and the errors of a field
  (`Field.error`) separately.
- Focuses the first control marked `aria-invalid="true"` when a submit is refused.
- Disables submit buttons while the form cannot be submitted.
- Runs multi-step forms, where each step is its own `<form>`.

## What it does not do

- No validation schemas. The app writes them (usually with Zod) and passes them
  to TanStack Form's validators.
- No API calls, toasts or routing. Those come in through the form's `onSubmit`
  and the app's own components.
- No product fields. A field tied to the product (feeds, mentions, uploads, a
  login) lives in the app, registered through `createAppForm`.

## Where it sits

| Aspect      | Value                                                                                                                                                        |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Scope       | `packages/web/*`: a frontend-only lib, single entry (`@web/form`)                                                                                            |
| Who imports | `apps/web` (its login, sign-up and email verification forms)                                                                                                 |
| Depends on  | `@tanstack/react-form`, `@web/ui` (the visual controls), `@web/shared` (helpers, dayjs), Zod, `react-colorful`, `react-easy-crop`, Lucide, Tailwind Variants |

`@web/form` never imports `@backend/*`. It depends on `@web/ui` for the controls
and on `@web/shared` for pure helpers; the apps do not import it through each
other.

## Vocabulary

- **App hooks**: what `createAppForm` returns: `useAppForm` (builds a form) and
  `withForm` (a form component that can be reused). Both know the built-in and
  registered fields.
- **Field component**: a control bound to one form field, such as
  `field.TextField`. It is rendered inside `form.AppField`.
- **`Form`**: the `form` element and its parts (`Form.error`,
  `Form.submitButton`, `Form.popupSubmit`).
- **`Field`**: the layout of one field, with `Field.label`, `Field.description`
  and `Field.error`. Its id links the control, the label and the error.
- **`StepForm`**: a multi-step form. Each step is a `<form>` shown only while it
  is the current one.
- **Submit error**: an error of the form's `onSubmit`, either returned by a
  submit validator or thrown by the submit handler. It is shown by `Form.error`,
  never by `Field.error`.
- **Field error**: an error of one field, from any validator except the submit
  ones. It is shown by `Field.error` once the field was touched.
