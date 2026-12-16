import FormField from './FormField.jsx'

export default function AddressFields({
  values,
  errors = {},
  onChange,
  idPrefix = 'address',
  nameLabel = 'Full name',
  showName = true,
  disabled = false,
}) {
  const set = (field) => (value) => onChange(field, value)
  return (
    <div className="address-fields">
      {showName && (
        <FormField
          id={`${idPrefix}-fullName`}
          label={nameLabel}
          value={values.fullName ?? ''}
          onChange={set('fullName')}
          error={errors.fullName}
          autoComplete="name"
          maxLength={120}
          disabled={disabled}
          wide
        />
      )}
      <FormField
        id={`${idPrefix}-phone`}
        label="Phone number"
        type="tel"
        inputMode="tel"
        value={values.phone ?? ''}
        onChange={set('phone')}
        error={errors.phone}
        autoComplete="tel"
        placeholder="+1 555 010 0123"
        maxLength={24}
        disabled={disabled}
      />
      <FormField
        id={`${idPrefix}-country`}
        label="Country"
        value={values.country ?? ''}
        onChange={set('country')}
        error={errors.country}
        autoComplete="country-name"
        maxLength={80}
        disabled={disabled}
      />
      <FormField
        id={`${idPrefix}-city`}
        label="City"
        value={values.city ?? ''}
        onChange={set('city')}
        error={errors.city}
        autoComplete="address-level2"
        maxLength={80}
        disabled={disabled}
      />
      <FormField
        id={`${idPrefix}-areaCode`}
        label="City / area code"
        value={values.areaCode ?? ''}
        onChange={set('areaCode')}
        error={errors.areaCode}
        autoComplete="postal-code"
        placeholder="e.g. 78701 or SW1A"
        maxLength={16}
        disabled={disabled}
      />
      <FormField
        id={`${idPrefix}-address`}
        label="Complete delivery address"
        value={values.address ?? ''}
        onChange={set('address')}
        error={errors.address}
        autoComplete="street-address"
        maxLength={300}
        multiline
        rows={3}
        disabled={disabled}
        wide
      />
    </div>
  )
}
