import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FiBell } from 'react-icons/fi';

import { refreshSubscription, toggleSubscription } from '../../store/librarySlice';
import { pickImage } from '../../Utils/format';

// There's no sign-in, so subscriptions are remembered in this browser only.
// The name and avatar are kept too, so the sidebar and command palette can list them.
const SubscribeButton = ({ channel }) => {
  const dispatch = useDispatch();
  const channelId = channel?.channelId;
  const saved = useSelector((state) => state.library.subscriptions.find((sub) => sub.channelId === channelId));
  const title = channel?.title || '';
  const avatar = pickImage(channel?.avatar) || '';

  useEffect(() => {
    if (saved && !saved.title && title) dispatch(refreshSubscription({ channelId, title, avatar }));
  }, [saved, channelId, title, avatar, dispatch]);

  if (!channelId) return null;

  const subscribed = !!saved;
  const toggle = () => dispatch(toggleSubscription({ channelId, title, avatar }));

  return (
    <button className={`subscribe-btn ${subscribed ? 'is-subscribed' : ''}`} onClick={toggle}>
      {subscribed ? <><FiBell /> Subscribed</> : 'Subscribe'}
    </button>
  );
};

export default SubscribeButton;
