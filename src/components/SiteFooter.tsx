import { Container } from './Container';
import { FOOTER_COLUMNS } from '../content';

export function SiteFooter() {
  return (
    <footer className="site-footer" id="about">
      <Container>
        <div className="footer-grid">
          <div>
            <h3>HUBSPACE 会员空间</h3>
            <p>示例页面使用的品牌、数据与配图均为虚构内容，仅用于响应式栅格与图片组件的联调演示。</p>
          </div>
          {FOOTER_COLUMNS.map(function (column) {
            return (
              <div key={column.title}>
                <h3>{column.title}</h3>
                <ul>
                  {column.links.map(function (link) {
                    return (
                      <li key={link}>
                        <a href="#top">{link}</a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </Container>
    </footer>
  );
}
