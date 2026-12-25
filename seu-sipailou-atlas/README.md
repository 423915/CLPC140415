# 四牌楼建筑志 · 东南大学

从南校门沿中央大道走到涌泉池，抬头看大礼堂的八角铜穹顶。这是一座用 Three.js 在浏览器里实时生成的三维校园，聚焦南京东南大学四牌楼校区的中轴与两侧院落。

![秋日涌泉池与大礼堂，截自本项目的三维飞行导览](docs/cover.jpg)

## 打开校园

[下载源码 ZIP](https://github.com/KitaHare/seu-sipailou-3d/archive/refs/heads/main.zip)，解压后用支持 WebGL 的浏览器打开 `index.html`。网页、模型、Three.js 和配乐都在仓库里，无需安装依赖或联网加载模型。查看外部档案和实景照片时才需要网络。

也可以在本地启动静态服务器：

```sh
git clone https://github.com/KitaHare/seu-sipailou-3d.git
cd seu-sipailou-3d
python -m http.server 8000 --bind 127.0.0.1
```

随后打开 [http://127.0.0.1:8000/](http://127.0.0.1:8000/)。

## 三种看法

- **飞行导览**：《梧桐向晚》全长 1 分 56 秒。穿过南校门，沿两行梧桐抵达大礼堂，再看健雄院、中大院、孟芳图书馆和李文正楼。右上角可以按建筑跳转，底部可开启配乐、暂停和拖动进度。按 Esc 返回。
- **建筑单体**：在底部选择大礼堂、孟芳图书馆、中大院或南校门。拖动旋转、滚轮缩放、右键拖动平移。打开「构件标注」或直接点模型，查看柱头、门廊、穹顶等特写。
- **中轴总览与梧桐大道**：在总览里点选周边楼宇，或进入树下视角，拖动滑块往返南门与涌泉池。切换夏秋两景，可以对比树荫、飘叶和水面倒影。

## 修改模型或镜头

几何体由代码生成，不依赖外部模型文件。场景以米为单位，Y 轴向上，+Z 指向校园中轴南端。想调整一座建筑，先改它的局部几何，再检查总览中的位置和特写镜头。

| 文件 | 内容 |
| --- | --- |
| [buildings.js](buildings.js) · [model.js](model.js) | 四座主建筑与共享构件：柱式、门窗、山花、屋顶 |
| [campus.js](campus.js) · [gardens.js](gardens.js) | 总平面、九组周边楼宇、道路、喷泉与植被 |
| [daylight.js](daylight.js) · [motion.js](motion.js) · [water.js](water.js) | 树影与材料反光、落叶、水花、水面反射 |
| [film.js](film.js) | 镜头路径、转场、章节、字幕和播放控制 |
| [catalogue.js](catalogue.js) | 建筑档案、参考资料、构件标注与特写机位 |
| [viewer.js](viewer.js) · [index.html](index.html) · [style.css](style.css) | 渲染、交互、页面和响应式布局 |

例如，要放慢某次转身，可以在 `film.js` 的 `takes` 中调大相邻关键帧的时间间隔。每一行依次是 `[秒, x, y, z, 方位角, 仰角]`，角度单位为度。相邻段落的重叠时间决定淡入淡出的长度。改变总时长后，请同步检查字幕、章节和配乐。

### 可选工具

- `python tools/bundle.py`：把网页、脚本、样式、音频和许可声明打包为单个 `build/sipailou.html`，只用 Python 标准库。
- [tools/score.py](tools/score.py)：生成原创导览配乐和模拟环境声。仅重新合成时需要 NumPy、SciPy 和 FFmpeg。以下命令生成试听文件，不会覆盖网页自带的音轨。

```sh
python -m pip install numpy scipy
python tools/score.py
ffmpeg -i tools/autumn.wav -c:a aac -b:a 192k -movflags +faststart tools/preview.m4a
```

## 资料与精度

这是非官方的校园建筑可视化项目。模型参考[校史馆总平面与南校门档案](https://history.seu.edu.cn/2020/1113/c18652a353159/page.htm)、[建筑学院校园图史](https://arch.seu.edu.cn/2022/0610/c9118a411434/page.htm)和[校友总会建筑介绍](https://seuaa.seu.edu.cn/2023/1228/c51495a477423/pagem.htm)。更多资料见网页里的「建模依据」和各建筑的「建筑档案」。

公开资料未覆盖的尺寸根据照片、航拍和总平面估算，侧后立面与周边建筑做了简化。模型不含室内，不能作为实测图、施工或文保修缮依据。欢迎通过 Issue 补充带有出处、拍摄方向和年代的校正资料。

## 许可

项目原创代码、程序化模型、配乐和渲染预览采用 [MIT 许可证](LICENSE)。随附的 Three.js r160 保留[原作者的 MIT 许可声明](THREE-LICENSE.txt)。外链照片和文献归各自权利人所有，不随本项目授权。
