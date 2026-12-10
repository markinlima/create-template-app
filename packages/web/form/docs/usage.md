# @web/form usage

## Install

Declare the lib in the app's `package.json` as a workspace dependency, then run
`bun install` at the root. The lib needs TanStack Form in the app's catalog too:

```json
"@web/form": "workspace:*"
```

## Import

The lib has one entry point:

```tsx
import { createAppForm, Field, Form, StepForm } from "@web/form";
```

## Create the app hooks once

Create the hooks in one module of the app, and import `useAppForm` from there
everywhere else:

```ts
import { createAppForm } from "@web/form";

import { getApiErrorMessage } from "@/lib/axios/get-api-error-message";

export const { useAppForm, withForm } = createAppForm({
  getSubmitErrorMessage: getApiErrorMessage,
});
```

`createAppForm` takes one options object:

| Option                  | Type                                      | What it does                                                                                                  |
| ----------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `fieldComponents`       | record of components                      | The app's own fields, as `field.<Name>`. They override a built-in field with the same name.                   |
| `formComponents`        | record of components                      | The app's own form parts, as `form.<Name>` inside `<form.AppForm>`.                                           |
| `getSubmitErrorMessage` | `(error: unknown) => string \| undefined` | Reads the message to show in `Form.error` when `onSubmit` throws. `undefined` falls back to the default text. |

It returns the TanStack Form hooks (`useAppForm`, `withForm`, and the rest),
where `useAppForm` stores the errors thrown by `onSubmit` as the submit error.

## A form

Pass the Zod schema of the endpoint as validators, lay out each field with
`Field`, and render the form parts inside `form.AppForm`:

```tsx
import { Field, Form } from "@web/form";

const form = useAppForm({
  defaultValues: { emailOrUsername: "", password: "" },
  validators: { onChange: signInBody, onSubmit: signInBody },
  onSubmit: async ({ value }) => {
    await signIn({ data: signInBody.parse(value) });
  },
});

<form.AppForm>
  <Form className="w-full space-y-6">
    <form.AppField name="emailOrUsername">
      {(field) => (
        <Field>
          <Field.label>E-mail ou nome de usuário:</Field.label>
          <field.TextField autoComplete="username" />
          <Field.error />
        </Field>
      )}
    </form.AppField>
    <form.AppField name="password">
      {(field) => (
        <Field>
          <Field.label>Senha:</Field.label>
          <field.PasswordField autoComplete="current-password" />
          <Field.error />
        </Field>
      )}
    </form.AppField>
    <Form.error />
    <Form.submitButton>Entrar</Form.submitButton>
  </Form>
</form.AppForm>;
```

This is the shape of the app's login form.

## Form parts

| Part                | Renders                                                         | Notes                                                                                     |
| ------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `Form`              | the `form` element                                              | Validates and submits. Focuses the first `aria-invalid` control when refused.             |
| `Form.error`        | `p` with the submit error                                       | Only the submit error. Renders nothing when there is none.                                |
| `Form.submitButton` | a `Button` with `type="submit"`                                 | Disabled while the form cannot be submitted. Prop `disableOnDefaultValue`.                |
| `Form.popupSubmit`  | a floating bar with `label`, a reset button and a submit button | Shows only when the form has submittable changes. Props `label`, `disableOnDefaultValue`. |

`Form`, `Form.error`, `Form.submitButton` and `Form.popupSubmit` read the form
context, so render them inside `<form.AppForm>`.

## Field parts

| Part                | Renders                                 | Notes                                                                    |
| ------------------- | --------------------------------------- | ------------------------------------------------------------------------ |
| `Field`             | a `div` with a unique id for the field  | Put the label, the control and the error inside it.                      |
| `Field.label`       | a `label` linked to the control         | Prop `required` shows a red `*`. It does not validate.                   |
| `Field.description` | a `p` with help text                    | Plain text. See [best practices](./best-practices.md#field-description). |
| `Field.error`       | a `p` with the first error of the field | Every error except the submit ones, shown after the field is touched.    |

## Built-in fields

Each one is a `field.<Name>` inside `form.AppField`. Every control takes the
`className` of the consuming code and the props of the control it wraps, except
the props the field owns (`id`, `name`, `value`, `onChange`, `onBlur`,
`aria-invalid`, `aria-describedby`).

| Name                       | Control                     | Props                                                                                                             | Behaviour                                                                                                                             |
| -------------------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `TextField`                | text input                  | `maxLength`, `disableCharCounter`                                                                                 | Shows `n/max` above the input when `maxLength` is set.                                                                                |
| `TextareaField`            | textarea                    | `maxLength`, `disableCharCounter`                                                                                 | Same counter as `TextField`.                                                                                                          |
| `PasswordField`            | password input              | the input props, without `type`                                                                                   | A button shows and hides the text.                                                                                                    |
| `ConfirmCodeField`         | 6-digit code                | the input props, without `type`, `maxLength`, `inputMode`, `pattern`                                              | Keeps only digits and cuts the value at 6.                                                                                            |
| `NumberField`              | number input                | `min` (default `0`), `max`, `step` (default `1`), `stepper` (default `false`), `suffix`                           | The value is a number and never goes below `min`. Arrow keys and the wheel move it by `step`. `stepper` shows minus and plus buttons. |
| `CentsField`               | currency input in cents     | `min` (default `0`), `max`, `step` (default `100`, for the arrow keys)                                            | Shows the amount formatted inside the input (`1999` becomes `R$ 19,99`); digits enter from the right, like on a bank terminal.        |
| `SelectField`              | dropdown                    | `options` (`{ value, label, icon? }`), `placeholder`, `defaultValue`, `className`                                 | Options are data. The selected option's icon shows in the trigger.                                                                    |
| `RadioField`               | radio group                 | `values` (`{ value, label? }`), `defaultValue`, `variant` (`card` or `text`, default `card`), `className`         | One value at a time.                                                                                                                  |
| `CheckboxField`            | checkbox                    | `children` (the label, may hold links)                                                                            | A boolean value.                                                                                                                      |
| `TagsField`                | tag input                   | `maxTagCount` (5), `maxTagLength` (20), `minTagLength` (1), `hideTagsCounter`, `onDuplicateTags`, `onInvalidTag`  | Enter or space adds a tag (commas split several). Backspace on an empty input removes the last one. Tags are lowercase and unique.    |
| `DatePickerField`          | date, date and time or time | `mode` (`date`, `datetime`, `time`), `min`, `max`, `minuteStep`, `locale`, `placeholder`, `clearable`, `disabled` | The value is a string: `YYYY-MM-DD`, `YYYY-MM-DDTHH:mm` or `HH:mm`. Opens a calendar popup.                                           |
| `SimpleRelativeDatePicker` | amount and unit             | `min` (1), `max`, `defaultValue` (`{ number, unit }`)                                                             | The value is the ISO date of "now + amount". Units: `d`, `m`, `y`.                                                                    |
| `ColorPickerField`         | button that opens a dialog  | `label`, `previousColor`, `disabled`, `className`                                                                 | The value is a hex color or `null`. `previousColor` can be restored with one click.                                                   |
| `CropImageField`           | image picker with crop      | a compound, see below                                                                                             | Choose, crop and confirm.                                                                                                             |

Examples of two of them:

```tsx
<form.AppField name="age">
  {(field) => (
    <Field>
      <Field.label required>Idade</Field.label>
      <field.NumberField min={18} max={120} stepper suffix="anos" />
      <Field.error />
    </Field>
  )}
</form.AppField>;

<form.AppField name="plan">
  {(field) => (
    <Field>
      <Field.label>Plano</Field.label>
      <field.SelectField
        options={[
          { value: "free", label: "Gratuito" },
          { value: "pro", label: "Pro" },
        ]}
        placeholder="Escolha um plano"
      />
      <Field.error />
    </Field>
  )}
</form.AppField>;
```

### CropImageField

`CropImageField` is a compound with the choose, crop and send steps as parts.
It is bound to the field of its `form.AppField`, and its value is a `File` or
`null`. Its root takes:

| Prop                   | Meaning                                                                 |
| ---------------------- | ----------------------------------------------------------------------- |
| `imageAspectRation`    | Aspect ratio of the crop (`1` for a square).                            |
| `acceptedFileTypes`    | Types the file picker accepts.                                          |
| `previousImageUrl`     | The current image, shown before a new one is chosen.                    |
| `uncroppableFileTypes` | Types sent as they are, with no crop step (an animated GIF).            |
| `getIsFileTypeAllowed` | `(fileType) => boolean`. A `false` drops the file.                      |
| `onFileTypeBlocked`    | Runs with the dropped `File`, to explain why.                           |
| `maxFileSizeInBytes`   | Largest file that can be sent. Checked on the file that is really sent. |
| `onConfirm`            | Runs after the user confirms the image.                                 |

Its children are the steps: `CropImageField.chooseImage`,
`CropImageField.cropImage` and `CropImageField.sendImage`. The steps are built
with the `Dialog` of `@web/ui`, so the app places the field inside a `Dialog`
of its own. The root does not open one. The `CropImageFieldProvider` and the
`useCropImageFieldContext` hook are exported for custom steps.

## StepForm

A multi-step form. Each step is its own `<form>`, rendered only while it is
current.

| Part                | Purpose                                                                                              |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| `StepForm`          | The root. Props: `steps` (`StepItem[]`) and `initialStepId`.                                         |
| `StepForm.progress` | The progress bar with one icon and label per enabled step.                                           |
| `StepForm.step`     | One step. Props: `stepId`, `enabled`, `onStepSubmit`, and the props of a `form`.                     |
| `StepForm.buttons`  | Back and next buttons of the current step. Props: `lastButtonText` (default `"Entrar"`), `disabled`. |

A `StepItem` is `{ id, icon, label, hideOnProgressBar?, enabled? }`.
`useStepForm` (exported) reads `currentStepId`, `next`, `back`, `goTo`,
`setStepEnabled` and the rest of the state inside a `StepForm`.

Default behavior of a step's submit: go to the next step, and submit the whole
form on the last one. `onStepSubmit` replaces it and receives `next`, `back`,
`goTo`, `isFirstStep`, `isLastStep` and `submit`.

`StepForm.buttons` reads the field context, so render it inside a
`form.AppField` render function. See the example in
[best practices](./best-practices.md#multi-step-forms).

## Exports

| Export                                                                                                                                                                                                                                                                                                                     | What it is                                    |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `createAppForm`, `CreateAppFormOptions`                                                                                                                                                                                                                                                                                    | The factory and its options type.             |
| `DEFAULT_SUBMIT_ERROR_MESSAGE`                                                                                                                                                                                                                                                                                             | The fallback text of `Form.error`.            |
| `Form`, `Field`, `StepForm`, `StepFormStepActions`, `StepItem`, `useStepForm`                                                                                                                                                                                                                                              | The compounds and their types.                |
| `TextField`, `NumberField`, `CentsField`, `SelectField`, `SelectOption`, `RadioField`, `RadioFieldValue`, `OTPField`, `PasswordField`, `TagsField`, `DatePickerField`, `SimpleRelativeDatePicker`, `ColorPickerField`, `CropImageField`, `CropImageFieldProvider`, `useCropImageFieldContext`, `CropImageFieldSharedProps` | The built-in fields and their types.          |
| `fieldContext`, `formContext`, `useFieldContext`, `useFormContext`                                                                                                                                                                                                                                                         | The TanStack Form contexts, for custom parts. |
