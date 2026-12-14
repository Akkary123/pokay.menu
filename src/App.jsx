import { I18nProvider } from './i18n/I18nProvider';
import { CartProvider } from './state/CartProvider';
import { MenuUIProvider } from './state/MenuUI';
import Header from './components/Header';
import Hero from './components/Hero';
import Cravings from './components/Cravings';
import { CategoryBar, CategorySidebar } from './components/CategoryNav';
import MenuSection from './components/MenuSection';
import ProductSheet from './components/ProductSheet';
import CartDrawer from './components/CartDrawer';
import FloatingUI from './components/FloatingUI';
import Footer from './components/Footer';
import { sections } from './lib/menu';
import { useActiveSection } from './lib/hooks';

const ids = sections.map((s) => s.id);

function Menu() {
  const active = useActiveSection(ids, 180);
  return (
    <div id="menu" className="scroll-mt-16 pt-16 lg:scroll-mt-[72px] lg:pt-28">
      <CategoryBar sections={sections} active={active} />
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 pt-6 sm:px-8 lg:grid-cols-[200px_minmax(0,1fr)] lg:px-12 lg:pt-0 xl:grid-cols-[220px_minmax(0,1fr)] xl:gap-20">
        <aside className="hidden lg:block">
          <CategorySidebar sections={sections} active={active} />
        </aside>
        <main>
          {sections.map((s) => <MenuSection key={s.id} section={s} />)}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <CartProvider>
        <MenuUIProvider>
          <Header />
          <Hero />
          <Cravings />
          <Menu />
          <Footer />
          <FloatingUI />
          <ProductSheet />
          <CartDrawer />
        </MenuUIProvider>
      </CartProvider>
    </I18nProvider>
  );
}
