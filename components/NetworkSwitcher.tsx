'use client'

import { useState } from 'react'
import { Network, ChevronDown } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface NetworkSwitcherProps {
  chainId: number | null
}

const networks = [
  { id: 1, name: 'Ethereum Mainnet', symbol: 'ETH' },
  { id: 5, name: 'Goerli Testnet', symbol: 'GOERLI' },
  { id: 11155111, name: 'Sepolia Testnet', symbol: 'SEPOLIA' },
  { id: 137, name: 'Polygon', symbol: 'MATIC' },
  { id: 80001, name: 'Mumbai Testnet', symbol: 'MUMBAI' },
  { id: 56, name: 'BSC', symbol: 'BSC' },
]

export default function NetworkSwitcher({ chainId }: NetworkSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false)

  const currentNetwork = networks.find(n => n.id === chainId) || {
    id: chainId || 0,
    name: chainId ? `Chain ${chainId}` : 'Not Connected',
    symbol: 'N/A',
  }

  const switchNetwork = async (targetChainId: number) => {
    if (typeof window === 'undefined' || !window.ethereum) {
      alert('Please install MetaMask to switch networks')
      return
    }

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${targetChainId.toString(16)}` }],
      })
      setIsOpen(false)
    } catch (switchError: any) {
      // This error code indicates that the chain has not been added to MetaMask
      if (switchError.code === 4902) {
        alert('This network is not added to MetaMask. Please add it manually.')
      } else {
        console.error('Error switching network:', switchError)
      }
    }
  }

  return (
    <div className="glass-strong rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary-500/20">
            <Network className="w-5 h-5 text-primary-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Network</h3>
            <p className="text-sm text-gray-400">Switch between networks</p>
          </div>
        </div>
      </div>

      <div className="relative">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setIsOpen(!isOpen)}
          className="w-full glass rounded-xl p-4 flex items-center justify-between hover:bg-white/5 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-green-400" />
            <span className="font-medium">{currentNetwork.name}</span>
          </div>
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-5 h-5 text-gray-400" />
          </motion.div>
        </motion.button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-full left-0 right-0 mt-2 glass-strong rounded-xl overflow-hidden z-10"
            >
              {networks.map((network) => (
                <motion.button
                  key={network.id}
                  whileHover={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
                  onClick={() => switchNetwork(network.id)}
                  className={`w-full p-4 text-left flex items-center justify-between transition-colors ${
                    network.id === chainId
                      ? 'bg-primary-500/20 border-l-4 border-primary-500'
                      : 'hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        network.id === chainId ? 'bg-green-400' : 'bg-gray-500'
                      }`}
                    />
                    <div>
                      <p className="font-medium">{network.name}</p>
                      <p className="text-xs text-gray-400">{network.symbol}</p>
                    </div>
                  </div>
                  {network.id === chainId && (
                    <span className="text-xs text-primary-400 font-semibold">Current</span>
                  )}
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
