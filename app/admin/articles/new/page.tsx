import ArticleEditorPage from '../[id]/edit/page';

export default function NewArticlePage() {
  return <ArticleEditorPage params={Promise.resolve({ id: 'new' })} />;
}
