
import React from 'react'
import "../App.css"
import { Link, useNavigate } from 'react-router-dom'
export default function LandingPage() {

    const router = useNavigate();

    return (
        <div className='landingPageContainer'>
            {/* <nav style={{padding:'18px 40px', maxWidth:1100, margin:'0 auto', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                <div className='navHeader'>
                    <h2 style={{margin:0}}>Apna Video Call</h2>
                </div>
                <div className='navlist'>
                    <Link to="/history" style={{marginRight:12}}>History</Link>
                    <Link to="/login" style={{marginRight:12}}>Login</Link>
                    <Link to="/signup" className='cta ghost'>Sign up</Link>
                </div>
            </nav> */}

            <div className='hero'>
                <div className='hero-left'>
                    <h1 className='hero-title'>High-quality meetings, simplified.</h1>
                    <p className='hero-sub'>Join or host secure video meetings with screen share, chat, and meeting history. Built lightweight and privacy-first.</p>
                    <div className='cta-row'>
                        <Link to="/signup" className='cta primary'>Create free account</Link>
                        <a onClick={()=>router('/home')} className='cta ghost'>Join a meeting</a>
                    </div>
                </div>
                <div className='hero-right'>
                    <img src="/mobile.png" alt="app preview" />
                </div>
            </div>


            <div className='features'>
                <div className='feature-card'>
                    <h3>Easy to use</h3>
                    <p>Start or join meetings with a single click. No unnecessary permissions.</p>
                </div>
                <div className='feature-card'>
                    <h3>Secure</h3>
                    <p>Meetings are protected; only people with meeting codes can join.</p>
                </div>
                <div className='feature-card'>
                    <h3>Lightweight</h3>
                    <p>Minimal UI and fast performance even on low bandwidth.</p>
                </div>
            </div>

            <div className='footer'>
                Built with ❤️ — Apna Zoom. © {new Date().getFullYear()}
            </div>

        </div>
    )
}
