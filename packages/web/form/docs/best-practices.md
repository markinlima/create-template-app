# @web/form best practices

## Recipes from the apps

### Login form

The app's login form validates with the same schema as the API, on every change
and on submit, and reads the submit error through `getSubmitErrorMessage`:

```tsx
const form = useAppForm({
  defaultValues: { emailOrUsername: "", password: "" },
  validators: { onChange: signInBody, onSubmit: signInBody },
  onSubmit: async ({ value }) => {
    const { user } = await signIn({ data: signInBody.parse(value) });
    // ...navigate
  },
});
```

The form shows the error of each field with `Field.error` and the error of the
API with `Form.error`. Errors of the API are already toasted by the query
client, so the form does not toast them again.

### One-time code

The verification form validates only on submit, with a schema picked from the
endpoint's schema, and uses the one-time code control:

```tsx
const otpSchema = verifyEmailBody.pick({ otp: true });

<form.AppField name="otp">
  {(field) => (
    <Field>
      <Field.label>Código de 6 dígitos:</Field.label>
      <field.ConfirmCodeField autoComplete="one-time-code" />
      <Field.error />
    </Field>
  )}
</form.AppField>;
```

### Multi-step forms

The lib has no multi-step form in the apps yet, so this recipe is an
EXAMPLE built from the lib's code. Each step's fields sit inside a
`form.AppField`, and the buttons are rendered inside one, because
`StepForm.buttons` reads the field context:

```tsx
// EXAMPLE: built from the StepForm parts; not used by the apps yet
<form.AppForm>
  <StepForm steps={steps}>
    <StepForm.progress />
    <StepForm.step stepId="contact">
      <form.AppField name="email">
        {(field) => (
          <Field>
            <Field.label>E-mail</Field.label>
            <field.TextField type="email" />
            <Field.error />
            <StepForm.buttons />
          </Field>
        )}
      </form.AppField>
    </StepForm.step>
    <StepForm.step stepId="done">
      <Form.submitButton>Concluir</Form.submitButton>
    </StepForm.step>
  </StepForm>
</form.AppForm>;
```

The `steps` array is a `StepItem[]`, for example
`[{ id: "contact", icon: MailIcon, label: "Contato" }, { id: "done", icon: CheckIcon, label: "Fim" }]`.

## Errors: where each one shows

| Error                                         | Shown by      | How it gets there                                              |
| --------------------------------------------- | ------------- | -------------------------------------------------------------- |
| A validator of a field (change, blur, mount)  | `Field.error` | The schema or validator of the field                           |
| A validator of the form on submit             | `Form.error`  | `validators.onSubmit` of `useAppForm`                          |
| `onSubmit` throws (an API error, for example) | `Form.error`  | `useAppForm` stores it; `getSubmitErrorMessage` reads the text |

Two rules follow from this:

- Put `Field.error` inside the `Field` of the control it describes. Outside a
  `Field` it cannot link to the control.
- `getSubmitErrorMessage` should return the message the user needs. When it
  returns `undefined`, the lib logs the real error to the console and shows
  `"Não foi possível enviar o formulário. Tente novamente."`.

## Pitfalls

| Mistake                                                                | What happens                                                                        | Fix                                                                                   |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| A form part (`Form.error`, `Form.submitButton`) outside `form.AppForm` | it reads a context that is not there                                                | Render it inside `<form.AppForm>`                                                     |
| `Field.error` outside the `Field`                                      | no link to the control, no id                                                       | Put it inside the `Field`                                                             |
| `StepForm.buttons` outside a `form.AppField`                           | it reads the field context                                                          | Render it in an `AppField` render function                                            |
| Relying on `Field.description` for a screen reader link                | the description has no id, so the control's `aria-describedby` does not point to it | Keep essential instructions in the label; see [field description](#field-description) |
| Submit button without `Form.submitButton`                              | no disabled state from the form                                                     | Use `Form.submitButton`, or pass `type="submit"` and handle `disabled` yourself       |
| `TagsField` with the user leaving the field                            | leaving the input adds what was typed as a tag                                      | Expect the tag on blur; that is the current behavior                                  |
| `NumberField` with `min={1}`                                           | typing a lower value is clamped to `min` at once                                    | Expect the clamp; use `min` only for limits that must hold                            |
| A `ColorPickerField` value of `null`                                   | the picker shows a dashed circle, with no color                                     | Start from `null` only when "no color" is a valid answer                              |
| `previousColor` is `undefined`                                         | the restore button does nothing                                                     | Pass `null` or a hex color                                                            |

### Field description

`Field.description` renders a `p` with no id, and the control's
`aria-describedby` only points to the error. So a description is read as
normal text, not as the control's description. Until the lib links it, keep the
important instruction in the label, and use the description for extra help.

## Recommended configuration

- Create the hooks once, in one module of the app, with `getSubmitErrorMessage`
  set to the app's error reader.
- Register the app's own fields with `fieldComponents`, not by copying the
  built-in ones. Registered fields override built-in ones with the same name, so
  choose names that do not clash.
- Validate with the endpoint's Zod schema, and infer the value type from it.
- Use `Field` for every control, so the label and the error link to it.

## Copy of the lib

The lib's own text is Portuguese, because it is user-facing: the default errors
(`"Campo inválido"`, `"Formulário inválido"`), the password toggle, the
`"Voltar"`, `"Próximo"` and `"Entrar"` of `StepForm.buttons` (the last one is
the default of `lastButtonText`), the counters and the color dialog. Pass the
app's own text through the props that take it (`lastButtonText`,
`placeholder`, `label`) when the app needs other words.

The crop image send step has product wording (a profile photo or a banner)
that comes from the lib. Treat it as a known gap, not as a pattern to copy.

## Edge cases

- `NumberField` and `CentsField` treat an empty or invalid typed value as `0`
  (and clamp it to `min`). Keep the Zod schema strict about what is valid.
- `SimpleRelativeDatePicker` stores a new ISO date when the amount or unit
  changes. Its value changes with the time of the change, not on each render.
- `CropImageField` sends an uncroppable type as it came. `maxFileSizeInBytes`
  is checked on the file sent, so a cropped image is checked after the crop.
- A failed submit focuses the first control marked `aria-invalid="true"`. A
  custom control must set that attribute and be focusable.

## Testing tips

- Pure helpers are easy to test with `bun test`: `getErrorMessage`,
  `getVisibleFieldErrors`, `isSubmitBlocked`, `focusFirstInvalidField` (with a
  fake container) and `stepNumber`. Put the test next to the helper.
- The components render DOM (inputs, focus, the dialog of the color picker and
  the crop). A DOM test needs a DOM library that the repo does not have yet;
  ask before adding one.
- The lib's memory file says the package has no test script. That is out of
  date: `test:unit` runs `bun test`. Check `package.json` before you rely on it.
