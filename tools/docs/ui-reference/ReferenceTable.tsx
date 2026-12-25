import { referenceSections, type ApiSections } from './index'

export function ReferenceTable({
  sections,
  locale,
}: {
  sections: ApiSections
  locale: 'ru' | 'en'
}) {
  const ru = locale === 'ru'
  return (
    <div data-ui-api="" lang={locale}>
      <p>
        {ru
          ? 'Звёздочкой отмечены обязательные свойства.'
          : 'An asterisk marks required props.'}
      </p>
      {referenceSections(sections, locale).map(
        ({ key, heading, element, rows }) => (
          <section key={key} data-api-section={key}>
            <h3 id={'api-' + key.toLowerCase()}>{heading}</h3>
            {element && (
              <p>
                {ru
                  ? 'Также поддерживаются HTML- и ARIA-атрибуты элемента '
                  : 'Also supports HTML and ARIA attributes for '}
                <code>{'<' + element + '>'}</code>.
              </p>
            )}
            <table aria-label={heading}>
              <thead>
                <tr>
                  <th scope="col">{ru ? 'Свойство' : 'Name'}</th>
                  <th scope="col">
                    {ru ? 'Описание и тип' : 'Description and type'}
                  </th>
                  <th scope="col">{ru ? 'По умолчанию' : 'Default'}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(row => (
                  <tr
                    key={row.name}
                    data-api-prop={(ru ? 'ru:' : 'en:') + key + '.' + row.name}
                  >
                    <th scope="row">
                      <code>{row.name}</code>
                      {row.required && '*'}
                    </th>
                    <td>
                      <div>
                        {row.description
                          .split('`')
                          .map((part, i) =>
                            i % 2 ? <code key={i}>{part}</code> : part,
                          )}
                      </div>
                      <div>
                        <code>{row.type}</code>
                      </div>
                      {row.detail && (
                        <details>
                          <summary>{ru ? 'Полный тип' : 'Full type'}</summary>
                          <code>{row.detail}</code>
                        </details>
                      )}
                    </td>
                    <td>{row.defaultValue ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ),
      )}
    </div>
  )
}
