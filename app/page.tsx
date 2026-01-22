'use client'

import { useState, useEffect } from 'react'
import { Wallet } from 'lucide-react'
import WalletConnect from '@/components/WalletConnect'
import WalletInfo from '@/components/WalletInfo'
import NetworkSwitcher from '@/components/NetworkSwitcher'
import TransactionPanel from '@/components/TransactionPanel'
import { motion } from 'framer-motion'

export default function Home() {
  const [isConnected, setIsConnected] = useState(false)
  const [account, setAccount] = useState<string | null>(null)
  const [balance, setBalance] = useState<string>('0')
  const [chainId, setChainId] = useState<number | null>(null)

  useEffect(() => {
    // Check if wallet is already connected
    if (typeof window !== 'undefined' && window.ethereum) {
      window.ethereum.request({ method: 'eth_accounts' })
        .then((accounts: string[]) => {
          if (accounts.length > 0) {
            setAccount(accounts[0])
            setIsConnected(true)
            updateWalletInfo(accounts[0])
          }
        })
        .catch(console.error)
    }
  }, [])

  const updateWalletInfo = async (address: string) => {
    if (typeof window !== 'undefined' && window.ethereum) {
      try {
        const provider = new (await import('ethers')).BrowserProvider(window.ethereum)
        const balance = await provider.getBalance(address)
        const network = await provider.getNetwork()
        
        setBalance((parseFloat(balance.toString()) / 1e18).toFixed(4))
        setChainId(Number(network.chainId))
      } catch (error) {
        console.error('Error updating wallet info:', error)
      }
    }
  }

  const handleConnect = (address: string) => {
    setAccount(address)
    setIsConnected(true)
    updateWalletInfo(address)
  }

  const handleDisconnect = () => {
    setAccount(null)
    setIsConnected(false)
    setBalance('0')
    setChainId(null)
  }

  return (
    <main className="min-h-screen relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 left-10 w-72 h-72 bg-primary-500/20 rounded-full blur-3xl"
          animate={{
            x: [0, 100, 0],
            y: [0, 50, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"
          animate={{
            x: [0, -100, 0],
            y: [0, -50, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <motion.div
            className="inline-flex items-center justify-center mb-6"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Wallet className="w-16 h-16 text-primary-400" />
          </motion.div>
          <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-primary-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
            Web3 Dashboard
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Connect your wallet and explore the decentralized web
          </p>
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {/* Left Column - Wallet Connection */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-1"
          >
            <div className="glass-strong rounded-2xl p-6 h-full">
              {!isConnected ? (
                <WalletConnect onConnect={handleConnect} />
              ) : (
                <WalletInfo
                  account={account!}
                  balance={balance}
                  chainId={chainId}
                  onDisconnect={handleDisconnect}
                />
              )}
            </div>
          </motion.div>

          {/* Right Column - Network & Transactions */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="lg:col-span-2 space-y-6"
          >
            <NetworkSwitcher chainId={chainId} />
            <TransactionPanel account={account} />
          </motion.div>
        </div>
      </div>
    </main>
  )
}
