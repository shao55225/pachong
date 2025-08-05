// PC前端专用爬虫
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

class PCFrontendCrawler {
  constructor(targetUrl = null) {
    this.browser = null;
    this.page = null;
    this.targetUrl = targetUrl || "https://pc-yx-black.ng-demo.xyz/#/";
    this.extractedData = {
      html: {},
      css: {},
      js: {},
      apis: [],
      images: [],
      fonts: [],
      components: [],
      forms: [],
      tables: [],
      buttons: [],
      modals: [],
      charts: [],
      configs: []
    };
  }

  async start() {
    console.log('🚀 启动PC前端爬虫...');
    console.log(`🎯 目标URL: ${this.targetUrl}`);
    
    try {
      await this.startBrowser();
      await this.setupAuthentication();
      await this.navigateToPage();
      await this.extractAllContent();
      await this.deepAnalyzeStructure();
      await this.extractAllResources();
      await this.analyzeApiAndDatabase();
      await this.generateComprehensiveReport();
      
      console.log('✅ PC前端爬虫执行完成！');
    } catch (error) {
      console.error('❌ 爬虫执行出错:', error.message);
    } finally {
      await this.close();
    }
  }

  async startBrowser() {
    console.log('📱 启动浏览器...');
    
    this.browser = await chromium.launch({
      headless: false,
      args: [
        '--disable-web-security',
        '--disable-features=VizDisplayCompositor',
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--disable-background-timer-throttling',
        '--disable-backgrounding-occluded-windows',
        '--disable-renderer-backgrounding'
      ]
    });

    this.page = await this.browser.newPage();
    
    // 监控所有网络请求
    await this.page.route('**/*', async (route) => {
      const request = route.request();
      const url = request.url();
      const method = request.method();
      
      this.extractedData.apis.push({
        url: url,
        method: method,
        headers: request.headers(),
        postData: request.postData(),
        timestamp: new Date().toISOString()
      });
      
      await route.continue();
    });
    
    console.log('✅ 浏览器启动完成');
  }

  async setupAuthentication() {
    console.log('🔐 设置认证信息...');
    
    // 设置认证头
    await this.page.setExtraHTTPHeaders({
      'Authorization': 'Bearer 1610fb91cc0cece406ece847f516499b'
    });
    
    // 设置Local Storage
    await this.page.addInitScript(() => {
      localStorage.setItem('AppToken', '1610fb91cc0cece406ece847f516499b');
      localStorage.setItem('area', 'CNY');
      localStorage.setItem('lang', 'zh');
    });
    
    // 设置Cookie
    await this.page.context().addCookies([
      {
        name: 'AppToken',
        value: '1610fb91cc0cece406ece847f516499b',
        domain: 'pc-yx-black.ng-demo.xyz',
        path: '/',
        httpOnly: false,
        secure: false,
        sameSite: 'Lax'
      }
    ]);
    
    console.log('✅ 认证信息设置完成');
  }

  async navigateToPage() {
    console.log('🌐 正在加载页面...');
    
    try {
      await this.page.goto(this.targetUrl, {
        waitUntil: 'domcontentloaded',
        timeout: 60000
      });
      
      // 等待页面基本加载完成
      await this.page.waitForTimeout(3000);
      
      console.log('✅ 页面加载完成');
    } catch (error) {
      console.log('⚠️ 页面加载超时，但继续执行分析...');
      // 即使超时也继续执行
    }
  }

  async extractAllContent() {
    console.log('📄 全量提取页面内容...');
    
    try {
      // 检查页面是否可用
      if (!this.page || this.page.isClosed()) {
        console.log('⚠️ 页面已关闭，跳过内容提取');
        return;
      }

      // 获取完整的HTML
      const html = await this.page.content();
      this.extractedData.html = {
        fullContent: html,
        length: html.length,
        timestamp: new Date().toISOString()
      };
      console.log(`📄 HTML内容长度: ${html.length} 字符`);
      
      // 获取页面标题
      const title = await this.page.title();
      console.log(`📋 页面标题: ${title}`);
      
      // 获取所有CSS
      const cssLinks = await this.page.$$eval('link[rel="stylesheet"]', links => 
        links.map(link => link.href)
      );
      console.log(`🎨 发现 ${cssLinks.length} 个CSS文件`);
      
      // 获取所有JS
      const jsScripts = await this.page.$$eval('script[src]', scripts => 
        scripts.map(script => script.src)
      );
      console.log(`⚡ 发现 ${jsScripts.length} 个JS文件`);
      
      // 获取所有图片
      const images = await this.page.$$eval('img', imgs => 
        imgs.map(img => ({
          src: img.src,
          alt: img.alt,
          width: img.width,
          height: img.height
        }))
      );
      this.extractedData.images = images;
      console.log(`🖼️ 发现 ${images.length} 个图片`);
      
    } catch (error) {
      console.error('❌ 内容提取失败:', error.message);
    }
  }

  async deepAnalyzeStructure() {
    console.log('🔍 深度分析页面结构...');
    
    try {
      if (!this.page || this.page.isClosed()) {
        console.log('⚠️ 页面已关闭，跳过结构分析');
        return;
      }

      // 分析所有组件
      const components = await this.page.$$eval('*', elements => {
        return elements.map(el => ({
          tagName: el.tagName,
          className: el.className,
          id: el.id,
          textContent: el.textContent?.substring(0, 100),
          attributes: Array.from(el.attributes).map(attr => ({
            name: attr.name,
            value: attr.value
          }))
        }));
      });
      this.extractedData.components = components;
      console.log(`🧩 发现 ${components.length} 个DOM元素`);
      
      // 分析所有表单
      const forms = await this.page.$$eval('form', forms => 
        forms.map(form => ({
          action: form.action,
          method: form.method,
          inputs: Array.from(form.querySelectorAll('input, select, textarea')).map(input => ({
            type: input.type,
            name: input.name,
            id: input.id,
            placeholder: input.placeholder,
            required: input.required
          }))
        }))
      );
      this.extractedData.forms = forms;
      console.log(`📝 发现 ${forms.length} 个表单`);
      
      // 分析所有按钮
      const buttons = await this.page.$$eval('button, .btn, [role="button"]', buttons => 
        buttons.map(btn => ({
          text: btn.textContent,
          type: btn.type,
          className: btn.className,
          disabled: btn.disabled
        }))
      );
      this.extractedData.buttons = buttons;
      console.log(`🔘 发现 ${buttons.length} 个按钮`);
      
    } catch (error) {
      console.error('❌ 结构分析失败:', error.message);
    }
  }

  async extractAllResources() {
    console.log('📦 提取所有资源文件...');
    
    try {
      if (!this.page || this.page.isClosed()) {
        console.log('⚠️ 页面已关闭，跳过资源提取');
        return;
      }

      // 获取所有CSS内容
      const cssElements = await this.page.$$('style');
      for (let i = 0; i < cssElements.length; i++) {
        const css = await cssElements[i].textContent();
        this.extractedData.css[`inline_${i}`] = {
          content: css,
          length: css.length,
          timestamp: new Date().toISOString()
        };
      }
      console.log(`🎨 提取了 ${cssElements.length} 个内联CSS`);
      
      // 获取所有JS内容
      const jsElements = await this.page.$$('script:not([src])');
      for (let i = 0; i < jsElements.length; i++) {
        const js = await jsElements[i].textContent();
        this.extractedData.js[`inline_${i}`] = {
          content: js,
          length: js.length,
          timestamp: new Date().toISOString()
        };
      }
      console.log(`⚡ 提取了 ${jsElements.length} 个内联JS`);
      
    } catch (error) {
      console.error('❌ 资源提取失败:', error.message);
    }
  }

  async analyzeApiAndDatabase() {
    console.log('🌐 分析API和数据库...');
    
    try {
      // 分析API调用
      const apiCalls = this.extractedData.apis.filter(api => 
        api.url.includes('/api/') || 
        api.url.includes('admin/') || 
        api.method !== 'GET'
      );
      console.log(`🔗 发现 ${apiCalls.length} 个API调用`);
      
      // 分析数据库相关操作
      const dbOperations = apiCalls.filter(api => 
        api.method === 'POST' || 
        api.method === 'PUT' || 
        api.method === 'DELETE'
      );
      console.log(`🗄️ 发现 ${dbOperations.length} 个数据库操作`);
      
    } catch (error) {
      console.error('❌ API和数据库分析失败:', error.message);
    }
  }

  async generateComprehensiveReport() {
    console.log('📊 生成全面报告...');
    
    const outputDir = path.join(__dirname, 'PC前端_全面分析');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    // 创建子目录
    const subDirs = ['html', 'css', 'js', 'api', 'images', 'components', 'forms'];
    subDirs.forEach(dir => {
      const subDir = path.join(outputDir, dir);
      if (!fs.existsSync(subDir)) {
        fs.mkdirSync(subDir, { recursive: true });
      }
    });
    
    try {
      // 保存HTML内容
      if (this.extractedData.html.fullContent) {
        const htmlPath = path.join(outputDir, 'html', 'full_page.html');
        fs.writeFileSync(htmlPath, this.extractedData.html.fullContent);
        console.log(`📄 HTML已保存到: ${htmlPath}`);
      }
      
      // 保存CSS内容
      const cssContent = Object.values(this.extractedData.css).map(css => css.content).join('\n\n');
      if (cssContent) {
        const cssPath = path.join(outputDir, 'css', 'extracted_styles.css');
        fs.writeFileSync(cssPath, cssContent);
        console.log(`🎨 CSS已保存到: ${cssPath}`);
      }
      
      // 保存JS内容
      const jsContent = Object.values(this.extractedData.js).map(js => js.content).join('\n\n');
      if (jsContent) {
        const jsPath = path.join(outputDir, 'js', 'extracted_scripts.js');
        fs.writeFileSync(jsPath, jsContent);
        console.log(`⚡ JS已保存到: ${jsPath}`);
      }
      
      // 保存API数据
      const apiPath = path.join(outputDir, 'api', 'api_calls.json');
      fs.writeFileSync(apiPath, JSON.stringify(this.extractedData.apis, null, 2));
      console.log(`🔗 API数据已保存到: ${apiPath}`);
      
      // 保存组件数据
      const componentsPath = path.join(outputDir, 'components', 'components_analysis.json');
      fs.writeFileSync(componentsPath, JSON.stringify(this.extractedData.components, null, 2));
      console.log(`🧩 组件分析已保存到: ${componentsPath}`);
      
      // 保存表单数据
      const formsPath = path.join(outputDir, 'forms', 'forms_analysis.json');
      fs.writeFileSync(formsPath, JSON.stringify(this.extractedData.forms, null, 2));
      console.log(`📝 表单分析已保存到: ${formsPath}`);
      
      // 生成综合报告
      const reportPath = path.join(outputDir, 'comprehensive_report.json');
      const report = {
        summary: {
          htmlLength: this.extractedData.html.length || 0,
          cssCount: Object.keys(this.extractedData.css).length,
          jsCount: Object.keys(this.extractedData.js).length,
          apiCount: this.extractedData.apis.length,
          imageCount: this.extractedData.images.length,
          componentCount: this.extractedData.components.length,
          formCount: this.extractedData.forms.length,
          buttonCount: this.extractedData.buttons.length
        },
        extractedData: this.extractedData,
        timestamp: new Date().toISOString()
      };
      fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
      console.log(`📊 综合报告已保存到: ${reportPath}`);
      
      console.log(`📁 所有文件已保存到: ${outputDir}`);
      
    } catch (error) {
      console.error('❌ 报告生成失败:', error.message);
    }
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      console.log('🔒 浏览器已关闭');
    }
  }
}

async function main() {
  const targetUrl = process.argv[2] || "https://pc-yx-black.ng-demo.xyz/#/";
  const crawler = new PCFrontendCrawler(targetUrl);
  await crawler.start();
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = PCFrontendCrawler; 