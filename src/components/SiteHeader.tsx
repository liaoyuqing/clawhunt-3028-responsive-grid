import { useState } from 'react';
import { Container } from './Container';

const PRIMARY_LINKS = [
  { label: '首页', href: '#top' },
  { label: '会员空间', href: '#spaces' },
  { label: '资源对接', href: '#network' },
  { label: '知识库', href: '#knowledge' },
  { label: '关于我们', href: '#about' },
];

const NETWORK_LINKS = [
  { label: '商机大厅', href: '#opportunities' },
  { label: '会员名录', href: '#directory' },
  { label: '活动日历', href: '#calendar' },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header" id="top" data-testid="site-header">
      <Container className="site-header__inner">
        <a className="brand" href="#top">
          HUBSPACE
          <span className="brand__sub">会员空间</span>
        </a>

        <nav className="nav-desktop" data-testid="nav-desktop" aria-label="主导航">
          <ul className="nav-desktop__list">
            {PRIMARY_LINKS.map(function (link) {
              const hasMenu = link.href === '#network';
              return (
                <li
                  key={link.label}
                  className={hasMenu ? 'nav-item nav-item--has-menu' : 'nav-item'}
                >
                  <a href={link.href}>{link.label}</a>
                  {hasMenu ? (
                    <ul className="nav-sub" data-testid="nav-sub">
                      {NETWORK_LINKS.map(function (sub) {
                        return (
                          <li key={sub.label}>
                            <a href={sub.href}>{sub.label}</a>
                          </li>
                        );
                      })}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
          <span className="nav-login">登录</span>
          <a className="nav-cta" href="#join" data-testid="nav-cta">
            申请入会
          </a>
        </nav>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="nav-drawer"
          data-testid="nav-toggle"
          onClick={function () {
            setOpen(!open);
          }}
        >
          {open ? '收起' : '菜单'}
        </button>
      </Container>

      <div
        id="nav-drawer"
        className={open ? 'nav-drawer is-open' : 'nav-drawer'}
        data-testid="nav-drawer"
      >
        <ul>
          {PRIMARY_LINKS.map(function (link) {
            return (
              <li key={link.label}>
                <a href={link.href}>{link.label}</a>
              </li>
            );
          })}
          <li>
            <a href="#join">登录 / 申请入会</a>
          </li>
        </ul>
      </div>
    </header>
  );
}
