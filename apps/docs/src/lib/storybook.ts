// Public Chromatic project IDs. The master permalink follows the latest upload.
const storybooks = {
  grid: { project: '6ace36e34624f121dc46dd4d', port: 6006 },
  ui: { project: '6b296be40c05abc2976fa78d', port: 6007 },
}

export const storyCatalog = (id: string) =>
  id.startsWith('tessera-ui-') ? 'ui' : 'grid'

export function storybookRoot(
  catalog: keyof typeof storybooks,
  devUrl?: URL | false,
) {
  const { project, port } = storybooks[catalog]
  return devUrl
    ? `${devUrl.protocol}//${devUrl.hostname}:${port}/`
    : `https://master--${project}.chromatic.com/`
}

export const storyUrl = (id: string, devUrl?: URL | false) =>
  `${storybookRoot(storyCatalog(id), devUrl)}?path=/story/${id}`
