import { Container } from './components/Container';
import { Grid, GridItem } from './components/Grid';
import { ResponsiveImage } from './components/ResponsiveImage';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { FEATURES, STATS } from './content';

export function App() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero" id="spaces">
          <Container>
            <p className="hero__eyebrow">Member space platform</p>
            <h1>把空间、资源与会员网络连成一张网</h1>
            <p className="hero__lede">
              面向商务会员空间的统一门户：会员在这里找到空间、服务与合作伙伴，运营团队在同一套系统里完成招商、服务与经营分析。
            </p>
            <div className="hero__actions">
              <a className="button button--solid" href="#join">
                申请入会
              </a>
              <a className="button button--ghost" href="#network">
                查看资源对接
              </a>
            </div>
            <figure className="media">
              <ResponsiveImage
                basePath="/images/hero"
                alt="会员空间共享办公区示意图"
                width={1920}
                height={1080}
                loading="eager"
              />
            </figure>
          </Container>
        </section>

        <section className="section" id="network">
          <Container>
            <div className="section__head">
              <h2>一个身份，贯通空间、服务与商机</h2>
              <p>平台把散落在各处的会员信息、服务记录与对接需求收拢到同一套数据结构里。</p>
            </div>
            <Grid testId="stats-grid">
              {STATS.map(function (stat) {
                return (
                  <GridItem key={stat.label} span={{ xs: 12, sm: 4, md: 4, lg: 4 }}>
                    <div className="card">
                      <div className="card__value">
                        {stat.value}
                        <span className="card__label"> {stat.unit}</span>
                      </div>
                      <h3>{stat.label}</h3>
                      <p className="card__label">{stat.note}</p>
                    </div>
                  </GridItem>
                );
              })}
            </Grid>
          </Container>
        </section>

        <section className="section section--tint" id="knowledge">
          <Container>
            <div className="section__head">
              <h2>六项平台能力</h2>
              <p>每一项能力都以独立工单交付，本页只承载官网展示层。</p>
            </div>
            <Grid testId="features-grid">
              {FEATURES.map(function (feature) {
                return (
                  <GridItem key={feature.title} span={{ xs: 12, sm: 6, md: 4, lg: 4 }}>
                    <div className="card">
                      <h3>{feature.title}</h3>
                      <p>{feature.body}</p>
                    </div>
                  </GridItem>
                );
              })}
            </Grid>
          </Container>
        </section>

        <section className="section">
          <Container>
            <div className="split">
              <div className="split__text">
                <h2>从场地运营到资源连接</h2>
                <p>
                  会员空间不再只是出租工位。平台把入驻企业的能力标签、合作意向与交付记录结构化，运营团队据此组织对接活动，会员据此找到合作伙伴。
                </p>
              </div>
              <div className="split__media">
                <ResponsiveImage
                  basePath="/images/space"
                  alt="会员空间路演厅示意图"
                  width={1920}
                  height={1080}
                />
              </div>
            </div>
          </Container>
        </section>

        <section className="section section--tint" id="join">
          <Container>
            <div className="section__head">
              <h2>加入会员网络</h2>
              <p>提交入会申请后，运营团队会在两个工作日内联系，安排空间参观与需求访谈。</p>
            </div>
            <div className="hero__actions">
              <a className="button button--solid" href="#top">
                填写入会申请
              </a>
            </div>
          </Container>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
