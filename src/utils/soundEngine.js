/**
 * @Input: 无
 * @Output: 程序化音效播放方法
 * @Pos: 音效系统核心，使用 Web Audio API 生成所有音效
 * @Notice: If this file changes, update this block AND the folder's README.
 */

class SoundEngine {
  constructor() {
    this.ctx = null
    this.masterGain = null
    this.enabled = true
    this.volume = 0.3
  }

  /**
   * 初始化音频上下文 (需要用户交互后调用)
   */
  init() {
    if (this.ctx) return

    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)()
      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = this.volume
      this.masterGain.connect(this.ctx.destination)
      console.log('[Sound] 音效系统已初始化')
    } catch (e) {
      console.warn('[Sound] 无法初始化音频:', e)
      this.enabled = false
    }
  }

  /**
   * 恢复音频上下文 (移动端需要)
   */
  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume()
    }
  }

  /**
   * 设置音量
   */
  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol))
    if (this.masterGain) {
      this.masterGain.gain.value = this.volume
    }
  }

  /**
   * 播放基础音调
   */
  playTone(frequency, duration, type = 'square', volume = 0.3) {
    if (!this.enabled || !this.ctx) return

    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()

    osc.type = type
    osc.frequency.value = frequency

    gain.gain.setValueAtTime(volume * this.volume, this.ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration)

    osc.connect(gain)
    gain.connect(this.masterGain)

    osc.start()
    osc.stop(this.ctx.currentTime + duration)
  }

  /**
   * 激光射击音效 (快速上扫)
   */
  playLaserShoot() {
    if (!this.enabled || !this.ctx) return

    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()

    osc.type = 'square'
    osc.frequency.setValueAtTime(800, this.ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.05)

    gain.gain.setValueAtTime(0.15 * this.volume, this.ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.05)

    osc.connect(gain)
    gain.connect(this.masterGain)

    osc.start()
    osc.stop(this.ctx.currentTime + 0.05)
  }

  /**
   * 敌人死亡爆炸音效 (白噪声 + 低频)
   */
  playExplosion() {
    if (!this.enabled || !this.ctx) return

    // 白噪声
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.15)
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate)
    const data = buffer.getChannelData(0)

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1
    }

    const noise = this.ctx.createBufferSource()
    noise.buffer = buffer

    const noiseGain = this.ctx.createGain()
    noiseGain.gain.setValueAtTime(0.2 * this.volume, this.ctx.currentTime)
    noiseGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15)

    noise.connect(noiseGain)
    noiseGain.connect(this.masterGain)
    noise.start()

    // 低频震动
    const osc = this.ctx.createOscillator()
    const oscGain = this.ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(200, this.ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(50, this.ctx.currentTime + 0.15)

    oscGain.gain.setValueAtTime(0.3 * this.volume, this.ctx.currentTime)
    oscGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15)

    osc.connect(oscGain)
    oscGain.connect(this.masterGain)

    osc.start()
    osc.stop(this.ctx.currentTime + 0.15)
  }

  /**
   * 购买成功音效 (上行和弦)
   */
  playPurchase() {
    if (!this.enabled || !this.ctx) return

    const notes = [523, 659, 784] // C5, E5, G5
    notes.forEach((freq, i) => {
      setTimeout(() => {
        this.playTone(freq, 0.1, 'sine', 0.2)
      }, i * 50)
    })
  }

  /**
   * 购买失败音效 (下行)
   */
  playError() {
    if (!this.enabled || !this.ctx) return

    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()

    osc.type = 'square'
    osc.frequency.setValueAtTime(200, this.ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.15)

    gain.gain.setValueAtTime(0.15 * this.volume, this.ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15)

    osc.connect(gain)
    gain.connect(this.masterGain)

    osc.start()
    osc.stop(this.ctx.currentTime + 0.15)
  }

  /**
   * 转生音效 (维度撕裂)
   */
  playPrestige() {
    if (!this.enabled || !this.ctx) return

    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(100, this.ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.4)
    osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.8)

    gain.gain.setValueAtTime(0.25 * this.volume, this.ctx.currentTime)
    gain.gain.setValueAtTime(0.25 * this.volume, this.ctx.currentTime + 0.6)
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.8)

    osc.connect(gain)
    gain.connect(this.masterGain)

    osc.start()
    osc.stop(this.ctx.currentTime + 0.8)
  }

  /**
   * 成就解锁音效 (琶音)
   */
  playAchievement() {
    if (!this.enabled || !this.ctx) return

    const notes = [523, 659, 784, 1047] // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      setTimeout(() => {
        this.playTone(freq, 0.15, 'sine', 0.25)
      }, i * 80)
    })
  }

  /**
   * 波次完成音效
   */
  playWaveComplete() {
    if (!this.enabled || !this.ctx) return

    const notes = [392, 523, 659] // G4, C5, E5
    notes.forEach((freq, i) => {
      setTimeout(() => {
        this.playTone(freq, 0.12, 'triangle', 0.2)
      }, i * 60)
    })
  }
}

// 导出单例
export const soundEngine = new SoundEngine()
