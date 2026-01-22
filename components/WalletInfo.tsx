'use client'

import { useState, useEffect } from 'react'
import { Copy, Check, LogOut, RefreshCw } from 'lucide-react'
import { motion } from 'framer-motion'

interface WalletInfoProps {
  account: string
  balance: string
  chainId: number | null
  onDisconnect: () => void
}

export default function WalletInfo({ account, balance, chainId, onDisconnect }: WalletInfoProps) {
  const [copied, setCopied] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const copyAddress = () => {
    navigator.clipboard.writeText(account)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const refreshBalance = async () => {
    if (typeof window !== 'undefined' && window.ethereum) {
      setIsRefreshing(true)
      try {
        const { BrowserProvider } = await import('ethers')
        const provider = new BrowserProvider(window.ethereum)
        const balance = await provider.getBalance(account)
        // Balance is updated by parent component
        setTimeout(() => setIsRefreshing(false), 500)
      } catch (error) {
        console.error('Error refreshing balance:', error)
        setIsRefreshing(false)
      }
    }
  }

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  const getNetworkName = (chainId: number | null) => {
    if (!chainId) return 'Unknown'
    const networks: { [key: number]: string } = {
      1: 'Ethereum Mainnet',
      5: 'Goerli Testnet',
      11155111: 'Sepolia Testnet',
      137: 'Polygon',
      80001: 'Mumbai Testnet',
      56: 'BSC',
      97: 'BSC Testnet',
    }
    return networks[chainId] || `Chain ${chainId}`
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <motion.div
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 mb-4"
        >
          <div className="w-3 h-3 rounded-full bg-white" />
        </motion.div>
        <h2 className="text-2xl font-bold mb-2">Wallet Connected</h2>
        <p className="text-gray-400 text-sm">{getNetworkName(chainId)}</p>
      </div>

      {/* Balance Card */}
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        className="glass rounded-xl p-6 border border-primary-500/30"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-gray-400 text-sm">Balance</span>
          <button
            onClick={refreshBalance}
            disabled={isRefreshing}
            className="p-1 hover:bg-white/10 rounded transition-colors"
          >
            <RefreshCw
              className={`w-4 h-4 text-gray-400 ${isRefreshing ? 'animate-spin' : ''}`}
            />
          </button>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold bg-gradient-to-r from-primary-400 to-purple-400 bg-clip-text text-transparent">
            {balance}
          </span>
          <span className="text-gray-500 text-lg">ETH</span>
        </div>
      </motion.div>

      {/* Address Card */}
      <div className="glass rounded-xl p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-400 mb-1">Address</p>
            <p className="font-mono text-sm truncate">{formatAddress(account)}</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={copyAddress}
            className="p-2 glass-strong rounded-lg hover:bg-white/10 transition-colors flex-shrink-0"
          >
            {copied ? (
              <Check className="w-4 h-4 text-green-400" />
            ) : (
              <Copy className="w-4 h-4 text-gray-400" />
            )}
          </motion.button>
        </div>
      </div>

      {/* Disconnect Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onDisconnect}
        className="w-full py-3 px-4 rounded-xl glass-strong hover:bg-red-500/20 border border-red-500/30 text-red-400 font-semibold transition-all duration-300 flex items-center justify-center gap-2"
      >
        <LogOut className="w-4 h-4" />
        Disconnect Wallet
      </motion.button>
    </div>
  )
}
