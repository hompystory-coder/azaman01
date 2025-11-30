import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'

type Bindings = {
  DB: D1Database
}

const app = new Hono<{ Bindings: Bindings }>()

// CORS 설정
app.use('/api/*', cors())

// 정적 파일 서빙
app.use('/static/*', serveStatic({ root: './public' }))

// ============================================
// API: 인증 확인
// ============================================
app.get('/api/auth/me', async (c) => {
  const authHeader = c.req.header('Authorization')
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401)
  }
  
  const token = authHeader.substring(7)
  
  // 간단한 토큰 검증 (실제로는 JWT 검증 필요)
  if (!token || token.length < 10) {
    return c.json({ error: 'Invalid token' }, 401)
  }
  
  // 테스트용 사용자 정보 반환
  return c.json({
    user: {
      id: 'user_test',
      email: 'hompystory@gmail.com',
      name: '테스트 사용자',
      role: 'user'
    }
  })
})

// ============================================
// API: 결제 요청 (PAYAPP)
// ============================================
app.post('/api/payment/payapp/request', async (c) => {
  const authHeader = c.req.header('Authorization')
  
  if (!authHeader) {
    return c.json({ error: 'Unauthorized' }, 401)
  }
  
  try {
    const body = await c.req.json()
    const { planType, amount } = body
    
    // PAYAPP 결제 URL 생성 (임시)
    const paymentId = 'pay_' + Date.now()
    
    return c.json({
      paymentId,
      payurl: `https://example.com/payapp?amount=${amount}&plan=${planType}`,
      linkkey: 'test_key',
      linkval: 'test_val'
    })
  } catch (error) {
    return c.json({ error: 'Payment request failed' }, 500)
  }
})

// ============================================
// API: 결제 상태 확인
// ============================================
app.get('/api/payment/status/:paymentId', async (c) => {
  const paymentId = c.req.param('paymentId')
  
  // 임시로 pending 상태 반환
  return c.json({
    paymentId,
    status: 'pending'
  })
})

// ============================================
// API: 무통장 입금
// ============================================
app.post('/api/subscription/payment/bank-transfer', async (c) => {
  const authHeader = c.req.header('Authorization')
  
  if (!authHeader) {
    return c.json({ error: 'Unauthorized' }, 401)
  }
  
  try {
    const body = await c.req.json()
    
    return c.json({
      success: true,
      message: '무통장 입금 신청이 완료되었습니다.'
    })
  } catch (error) {
    return c.json({ error: 'Bank transfer request failed' }, 500)
  }
})

// ============================================
// 홈페이지
// ============================================
app.get('/', (c) => {
  return c.html(`
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>YouTube Shorts Generator</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
</head>
<body class="bg-gradient-to-br from-purple-50 to-pink-50 min-h-screen">
    <div class="container mx-auto px-4 py-12">
        <h1 class="text-5xl font-bold text-center text-gray-800 mb-8">
            <i class="fas fa-video text-purple-600 mr-3"></i>
            YouTube Shorts Generator
        </h1>
        
        <div class="max-w-4xl mx-auto text-center">
            <p class="text-xl text-gray-600 mb-8">
                AI 기반 YouTube Shorts 자동 생성 플랫폼
            </p>
            
            <div class="grid md:grid-cols-2 gap-6 mb-12">
                <div class="bg-white rounded-xl p-8 shadow-lg">
                    <i class="fas fa-magic text-4xl text-purple-600 mb-4"></i>
                    <h3 class="text-2xl font-bold text-gray-800 mb-3">AI 자동 생성</h3>
                    <p class="text-gray-600">블로그 콘텐츠를 YouTube Shorts로 자동 변환</p>
                </div>
                
                <div class="bg-white rounded-xl p-8 shadow-lg">
                    <i class="fas fa-bolt text-4xl text-orange-600 mb-4"></i>
                    <h3 class="text-2xl font-bold text-gray-800 mb-3">빠른 제작</h3>
                    <p class="text-gray-600">몇 분 만에 완성되는 고품질 영상</p>
                </div>
            </div>
            
            <div class="space-y-4">
                <a href="/payment.html?plan=monthly" class="inline-block px-12 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-full text-xl hover:from-purple-700 hover:to-pink-700 transition shadow-lg">
                    <i class="fas fa-rocket mr-2"></i>
                    구독하기
                </a>
                
                <p class="text-gray-600">
                    <i class="fas fa-gift text-green-600 mr-2"></i>
                    3일 무료 체험 제공
                </p>
            </div>
        </div>
        
        <div class="mt-16 text-center">
            <h2 class="text-3xl font-bold text-gray-800 mb-8">요금제</h2>
            
            <div class="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                <div class="bg-white rounded-xl p-8 shadow-xl border-2 border-yellow-400">
                    <h3 class="text-2xl font-bold text-gray-800 mb-4">월간 구독</h3>
                    <div class="text-4xl font-bold text-purple-600 mb-6">
                        33,000원<span class="text-lg text-gray-600">/월</span>
                    </div>
                    <a href="/payment.html?plan=monthly" class="block w-full py-3 bg-gradient-to-r from-yellow-500 to-orange-600 text-white rounded-lg hover:from-yellow-600 hover:to-orange-700 transition font-bold">
                        월간 구독하기
                    </a>
                </div>
                
                <div class="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-8 shadow-xl border-4 border-green-500">
                    <div class="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                        25% 할인
                    </div>
                    <h3 class="text-2xl font-bold text-gray-800 mb-4">연간 구독</h3>
                    <div class="text-4xl font-bold text-green-600 mb-2">
                        297,000원<span class="text-lg text-gray-600">/년</span>
                    </div>
                    <p class="text-sm text-gray-500 line-through mb-4">정가: 396,000원</p>
                    <a href="/payment.html?plan=annual" class="block w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 transition font-bold">
                        연간 구독하기 (25% 할인)
                    </a>
                </div>
            </div>
        </div>
    </div>
    
    <script>
        // localStorage에 토큰 저장 (결제 페이지에서 사용)
        const testToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test_token_for_payment';
        localStorage.setItem('auth_token', testToken);
        sessionStorage.setItem('auth_token', testToken);
        document.cookie = \`auth_token=\${testToken}; path=/\`;
    </script>
</body>
</html>
  `)
})

export default app
