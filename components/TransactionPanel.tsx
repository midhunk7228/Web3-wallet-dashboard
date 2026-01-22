'use client'

import { useState } from 'react'
import { Send, ArrowRightLeft, History } from 'lucide-react'
import { motion } from 'framer-motion'

interface TransactionPanelProps {
  account: string | null
}

export default function TransactionPanel({ account }: TransactionPanelProps) {
  const [toAddress, setToAddress] = useState('')
  const [amount, setAmount] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [txHash, setTxHash] = useState<string | null>(null)

  const sendTransaction = async () => {
    if (!account || !toAddress || !amount) {
      alert('Please fill in all fields')
      return
    }

    // Validate Ethereum address
    if (!/^0x[a-fA-F0-9]{40}$/.test(toAddress)) {
      alert('Please enter a valid Ethereum address')
      return
    }

    // Validate amount
    const amountNum = parseFloat(amount)
    if (isNaN(amountNum) || amountNum <= 0) {
      alert('Please enter a valid amount')
      return
    }

    if (typeof window === 'undefined' || !window.ethereum) {
      alert('Please install MetaMask')
      return
    }

    setIsSending(true)
    setTxHash(null)

    try {
      const { BrowserProvider, parseEther } = await import('ethers')
      const provider = new BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()

      const tx = await signer.sendTransaction({
        to: toAddress,
        value: parseEther(amount),
      })

      setTxHash(tx.hash)
      
      // Wait for transaction to be mined
      await tx.wait()
      alert('Transaction successful!')
      
      // Reset form
      setToAddress('')
      setAmount('')
    } catch (error: any) {
      console.error('Transaction error:', error)
      if (error.code === 4001) {
        alert('Transaction rejected by user')
      } else {
        alert(`Transaction failed: ${error.message}`)
      }
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="glass-strong rounded-2xl p-6 space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-purple-500/20">
          <ArrowRightLeft className="w-5 h-5 text-purple-400" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">Send Transaction</h3>
          <p className="text-sm text-gray-400">Transfer ETH to any address</p>
        </div>
      </div>

      {!account ? (
        <div className="text-center py-8 text-gray-400">
          <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>Connect your wallet to send transactions</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              To Address
            </label>
            <input
              type="text"
              value={toAddress}
              onChange={(e) => setToAddress(e.target.value)}
              placeholder="0x..."
              className="w-full glass rounded-xl px-4 py-3 bg-white/5 border border-white/10 focus:border-primary-500 focus:outline-none transition-colors font-mono text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Amount (ETH)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.0"
              step="0.0001"
              min="0"
              className="w-full glass rounded-xl px-4 py-3 bg-white/5 border border-white/10 focus:border-primary-500 focus:outline-none transition-colors text-lg"
            />
          </div>

          {txHash && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 rounded-lg bg-green-500/20 border border-green-500/50 text-green-400 text-sm"
            >
              <p className="font-semibold mb-1">Transaction Hash:</p>
              <a
                href={`https://etherscan.io/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs break-all hover:underline"
              >
                {txHash}
              </a>
            </motion.div>
          )}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={sendTransaction}
            disabled={isSending || !toAddress || !amount}
            className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold text-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-purple-500/50"
          >
            {isSending ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                />
                Sending...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                Send Transaction
              </>
            )}
          </motion.button>

          <div className="text-xs text-gray-500 text-center space-y-1 pt-2">
            <p>⚠️ Always verify the recipient address before sending</p>
            <p>Transactions are irreversible once confirmed</p>
          </div>
        </div>
      )}
    </div>
  )
}
