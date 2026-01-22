'use client'

import { useState, useEffect } from 'react'
import { Wallet, AlertCircle, ExternalLink } from 'lucide-react'
import { motion } from 'framer-motion'

interface WalletConnectProps {
  onConnect: (address: string) => void
}

export default function WalletConnect({ onConnect }: WalletConnectProps) {
  const [isConnecting, setIsConnecting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasWallet, setHasWallet] = useState(false)

  const checkWalletAvailability = () => {
    if (typeof window !== 'undefined' && window.ethereum) {
      setHasWallet(true)
      setError(null)
    } else {
      setHasWallet(false)
    }
  }

  useEffect(() => {
    // Check for wallet on mount
    checkWalletAvailability()
    
    // Listen for wallet injection (some wallets inject asynchronously)
    if (typeof window !== 'undefined') {
      const checkWallet = () => {
        if (window.ethereum) {
          setHasWallet(true)
          setError(null)
        } else {
          setHasWallet(false)
        }
      }
      
      // Check immediately
      checkWallet()
      
      // Listen for ethereum injection
      window.addEventListener('ethereum#initialized', checkWallet, { once: true })
      
      // Poll for wallet (some wallets take time to inject)
      const interval = setInterval(checkWallet, 1000)
      
      // Cleanup after 10 seconds
      setTimeout(() => clearInterval(interval), 10000)
      
      return () => {
        window.removeEventListener('ethereum#initialized', checkWallet)
        clearInterval(interval)
      }
    }
  }, [])

  const connectWallet = async () => {
    // Re-check wallet availability
    checkWalletAvailability()
    
    if (typeof window === 'undefined' || !window.ethereum) {
      setError('MetaMask or another Web3 wallet is required. Please install MetaMask.')
      return
    }

    setIsConnecting(true)
    setError(null)

    try {
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      })

      if (accounts && accounts.length > 0) {
        onConnect(accounts[0])
      }
    } catch (err: any) {
      if (err.code === 4001) {
        setError('Please connect to MetaMask to continue.')
      } else {
        setError('Failed to connect wallet. Please try again.')
      }
      console.error('Error connecting wallet:', err)
    } finally {
      setIsConnecting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-purple-500 mb-4"
        >
          <Wallet className="w-10 h-10 text-white" />
        </motion.div>
        <h2 className="text-2xl font-bold mb-2">Connect Your Wallet</h2>
        <p className="text-gray-400 text-sm">
          Connect with MetaMask to get started
        </p>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-400 text-sm"
        >
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </motion.div>
      )}

      {!hasWallet && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-yellow-500/20 border border-yellow-500/50 text-yellow-400 text-sm space-y-3"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold mb-2">No Web3 Wallet Detected</p>
              <p className="mb-3">To use this app, you need to install a Web3 wallet extension like MetaMask.</p>
              <a
                href="https://metamask.io/download/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-yellow-500/30 hover:bg-yellow-500/40 transition-colors text-sm font-medium"
              >
                Install MetaMask
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </motion.div>
      )}

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={connectWallet}
        disabled={isConnecting || !hasWallet}
        className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-primary-500 to-purple-500 hover:from-primary-600 hover:to-purple-600 text-white font-semibold text-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-primary-500/50"
      >
        {isConnecting ? (
          <>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
            />
            Connecting...
          </>
        ) : (
          <>
            <Wallet className="w-5 h-5" />
            {hasWallet ? 'Connect Wallet' : 'Install Wallet First'}
          </>
        )}
      </motion.button>

      {hasWallet && (
        <div className="text-center text-xs text-gray-500 space-y-1">
          <p>By connecting, you agree to use this app at your own risk.</p>
          <p>Always verify transactions before confirming.</p>
        </div>
      )}

      {!hasWallet && (
        <div className="text-center text-xs text-gray-500 space-y-2 pt-2">
          <p className="font-semibold text-gray-400">After installing MetaMask:</p>
          <ol className="list-decimal list-inside space-y-1 text-left max-w-xs mx-auto">
            <li>Refresh this page</li>
            <li>Click the MetaMask extension icon</li>
            <li>Complete the setup process</li>
            <li>Return here and click "Connect Wallet"</li>
          </ol>
        </div>
      )}
    </div>
  )
}
